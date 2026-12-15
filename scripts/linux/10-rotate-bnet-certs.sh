#!/usr/bin/env bash
# ==============================================================================
# scripts/linux/10-rotate-bnet-certs.sh - Automated BnetServer TLS 1.3 Cert Rotation
# ==============================================================================
# Rotates, generates, and validates TLS 1.3 certificates and private keys used by
# TrinityCore bnetserver (Port 1119 / REST Port 8081).
#
# Enforces:
#   - Key pair validation (certificate modulus matches private key)
#   - Expiration date checking
#   - Strict chmod 600 file permissions
#   - Automated reload of systemd user unit 'tc-bnet.service'
#
# Usage:
#   ./scripts/linux/10-rotate-bnet-certs.sh [--cert <file>] [--key <file>] [--domain <fqdn>] [--generate-self-signed]
# ==============================================================================

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$SCRIPT_DIR/common.sh"

log_header "TrinityCore BnetServer TLS 1.3 Certificate Rotation"
check_not_root

TARGET_DIR="${REALMS_DIR}/Dalaran/etc/certs"
CERT_DEST="${TARGET_DIR}/bnetserver.cert.pem"
KEY_DEST="${TARGET_DIR}/bnetserver.key.pem"

SOURCE_CERT=""
SOURCE_KEY=""
DOMAIN="${REALM_WAN_DOMAIN:-play.trinitycore.local}"
GENERATE_SELF_SIGNED=0
DRY_RUN=0

while [[ $# -gt 0 ]]; do
    case "$1" in
        --cert)
            SOURCE_CERT="$2"
            shift 2
            ;;
        --key)
            SOURCE_KEY="$2"
            shift 2
            ;;
        --domain)
            DOMAIN="$2"
            shift 2
            ;;
        --self-signed|--generate-self-signed)
            GENERATE_SELF_SIGNED=1
            shift
            ;;
        --dry-run)
            DRY_RUN=1
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [--cert <file>] [--key <file>] [--domain <name>] [--self-signed] [--dry-run]"
            exit 0
            ;;
        *)
            log_warn "Unknown parameter: $1"
            shift
            ;;
    esac
done

mkdir -p "$TARGET_DIR"
chmod 700 "$TARGET_DIR"

# 1. Determine certificate source or generate self-signed
if [[ -n "$SOURCE_CERT" && -n "$SOURCE_KEY" ]]; then
    if [[ ! -f "$SOURCE_CERT" ]]; then
        log_error "Source certificate file not found: $SOURCE_CERT"
        exit 1
    fi
    if [[ ! -f "$SOURCE_KEY" ]]; then
        log_error "Source private key file not found: $SOURCE_KEY"
        exit 1
    fi
    log_info "Step 1/4: Using external certificate and private key:"
    log_info "  Cert: $SOURCE_CERT"
    log_info "  Key:  $SOURCE_KEY"
elif [[ $GENERATE_SELF_SIGNED -eq 1 ]] || [[ ! -f "$CERT_DEST" || ! -f "$KEY_DEST" ]]; then
    log_info "Step 1/4: Generating hardened 4096-bit RSA TLS 1.3 certificate for '$DOMAIN'..."
    TMP_KEY="$(mktemp)"
    TMP_CERT="$(mktemp)"
    
    openssl req -x509 -nodes -days 365 -newkey rsa:4096 \
        -keyout "$TMP_KEY" \
        -out "$TMP_CERT" \
        -subj "/C=US/ST=Azeroth/L=Dalaran/O=TrinityCore Multi-Realm/CN=${DOMAIN}" \
        -addext "subjectAltName=DNS:${DOMAIN},DNS:localhost,IP:127.0.0.1" \
        2>/dev/null

    SOURCE_CERT="$TMP_CERT"
    SOURCE_KEY="$TMP_KEY"
    log_success "Generated new self-signed TLS certificate (Valid: 365 days, 4096-bit RSA)."
else
    log_info "Step 1/4: Re-validating existing certificate installation at $TARGET_DIR..."
    SOURCE_CERT="$CERT_DEST"
    SOURCE_KEY="$KEY_DEST"
fi

# 2. Cryptographic Validation
log_info "Step 2/4: Validating cryptographic integrity..."
if ! command -v openssl &>/dev/null; then
    log_error "OpenSSL CLI utility not found in PATH."
    exit 1
fi

CERT_PUB_HASH="$(openssl x509 -noout -pubkey -in "$SOURCE_CERT" 2>/dev/null | openssl sha256 | awk '{print $2}')"
KEY_PUB_HASH="$(openssl pkey -pubout -in "$SOURCE_KEY" 2>/dev/null | openssl sha256 | awk '{print $2}')"

if [[ -z "$CERT_PUB_HASH" || "$CERT_PUB_HASH" != "$KEY_PUB_HASH" ]]; then
    log_error "Cryptographic Mismatch: Certificate public key does not match private key!"
    exit 1
fi
log_success "  [OK] Public key SHA-256 match confirmed: ${CERT_PUB_HASH:0:16}..."

EXPIRY_STR="$(openssl x509 -enddate -noout -in "$SOURCE_CERT" | cut -d= -f2)"
log_info "  [OK] Certificate Expiration Date: $EXPIRY_STR"

# Check if certificate is expired
if openssl x509 -checkend 0 -noout -in "$SOURCE_CERT" &>/dev/null; then
    log_success "  [OK] Certificate is currently VALID (not expired)."
else
    log_error "  [FAIL] Certificate has EXPIRED on $EXPIRY_STR!"
    exit 1
fi

# 3. Deploy & Enforce chmod 600
if [[ $DRY_RUN -eq 1 ]]; then
    log_warn "Dry run mode active. Skipping file copy and service reload."
    exit 0
fi

log_info "Step 3/4: Staging certificate and key with strict chmod 600 permissions..."
if [[ "$SOURCE_CERT" != "$CERT_DEST" ]]; then
    cp -f "$SOURCE_CERT" "$CERT_DEST"
fi
if [[ "$SOURCE_KEY" != "$KEY_DEST" ]]; then
    cp -f "$SOURCE_KEY" "$KEY_DEST"
fi

chmod 600 "$CERT_DEST" "$KEY_DEST"
log_success "  [OK] $CERT_DEST (chmod 600)"
log_success "  [OK] $KEY_DEST (chmod 600)"

# Clean temporary files if created
[[ -n "${TMP_CERT:-}" && -f "$TMP_CERT" ]] && rm -f "$TMP_CERT"
[[ -n "${TMP_KEY:-}" && -f "$TMP_KEY" ]] && rm -f "$TMP_KEY"

# 4. Signal BnetServer Daemon
log_info "Step 4/4: Triggering reload of BnetServer daemon..."
if command -v systemctl &>/dev/null; then
    if systemctl --user is-active tc-bnet.service &>/dev/null; then
        log_info "Reloading systemd unit 'tc-bnet.service'..."
        systemctl --user reload-or-restart tc-bnet.service && log_success "BnetServer reloaded successfully."
    else
        log_info "systemd unit 'tc-bnet.service' is not currently active. Ready for next service start."
    fi
else
    log_info "Systemd not available in this environment. Certificates are ready on disk."
fi

FINGERPRINT="$(openssl x509 -noout -fingerprint -sha256 -in "$CERT_DEST" | cut -d= -f2)"
log_success "TLS 1.3 Certificate rotation complete for BnetServer!"
log_info "SHA-256 Fingerprint: $FINGERPRINT"
log_info "Cert Path: $CERT_DEST"
log_info "Key Path:  $KEY_DEST"
