import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Realm,
  ClusterStatus,
  DownloadCatalog,
  LauncherRelease,
  ClientMirror,
  ClientBuildTarget,
  ClientOsTarget,
  LogEntry
} from '../types/cluster';
import {
  Download,
  Copy,
  Check,
  RefreshCw,
  Globe,
  Terminal,
  FileCode2,
  ShieldCheck,
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Magnet,
  HardDrive,
  Laptop,
  X
} from 'lucide-react';
import { WotlkFrostIcon, TwwTitanIcon } from './FactionIcons';

interface ClientsLaunchersViewProps {
  realms: Realm[];
  clusterStatus: ClusterStatus;
  initialCatalog: DownloadCatalog;
  isDense?: boolean;
  onSyncState?: (data: {
    downloadCatalog?: DownloadCatalog;
    logs?: LogEntry[];
  }) => void;
}

const isSafeLinkHref = (rawUrl?: string): boolean => {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('magnet:?') ||
    trimmed.startsWith('/api/downloads/clients/')
  );
};

const resolveMirrorHref = (rawUrl: string): string => {
  const match = rawUrl.match(/^https?:\/\/cdn-[a-z0-9-]+\.trinity-cluster\.net\/clients\/([a-zA-Z0-9._-]+)$/i);
  if (match) {
    return `/api/downloads/clients/${encodeURIComponent(match[1])}`;
  }
  return rawUrl;
};

const formatOsLabel = (os: ClientOsTarget): string => {
  if (os === 'windows') return 'Windows x64';
  if (os === 'linux') return 'Linux / Steam Deck';
  return 'macOS';
};

const formatBuildLabel = (build: ClientBuildTarget): string => {
  if (build === '3.4.3_54261') return '3.4.3 (Build 54261)';
  if (build === '11.1.0_60257') return '11.1.0 (Build 60257)';
  return 'Multi-Build (3.4.3 & 11.1.0)';
};

export const ClientsLaunchersView: React.FC<ClientsLaunchersViewProps> = ({
  realms,
  clusterStatus,
  initialCatalog,
  isDense = false,
  onSyncState
}) => {
  const [catalog, setCatalog] = useState<DownloadCatalog>(initialCatalog);
  const [viewMode, setViewMode] = useState<'portal' | 'manage'>('portal');

  // Portal Filters
  const [selectedBuild, setSelectedBuild] = useState<'all' | '3.4.3_54261' | '11.1.0_60257'>('all');
  const [selectedOs, setSelectedOs] = useState<'all' | ClientOsTarget>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick-Connect Generator State
  const [selectedRealmId, setSelectedRealmId] = useState<number>(realms[0]?.id || 1);
  const [scriptOs, setScriptOs] = useState<ClientOsTarget>('windows');
  const [previewTab, setPreviewTab] = useState<'config_wtf' | 'launch_script'>('config_wtf');
  const [portalOverride, setPortalOverride] = useState<string>('');

  // Interaction & Feedback State
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(false);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [probingMirrorId, setProbingMirrorId] = useState<string | null>(null);
  const [probingAll, setProbingAll] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedReleaseId, setExpandedReleaseId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Admin Manager Forms
  const [portalForm, setPortalForm] = useState(initialCatalog.portal);
  const [savingPortal, setSavingPortal] = useState<boolean>(false);

  const [editingReleaseId, setEditingReleaseId] = useState<string | null>(null);
  const [releaseForm, setReleaseForm] = useState({
    name: '',
    category: 'launcher' as 'launcher' | 'arctium_patcher',
    version: '',
    channel: 'stable' as 'stable' | 'beta',
    buildTarget: 'multi' as ClientBuildTarget,
    os: 'windows' as ClientOsTarget,
    fileSizeMb: '48.0',
    sha256: '',
    externalUrl: '',
    changelog: '',
    setupNotes: ''
  });
  const [savingRelease, setSavingRelease] = useState<boolean>(false);
  const [confirmDeleteReleaseId, setConfirmDeleteReleaseId] = useState<string | null>(null);

  const [editingMirrorId, setEditingMirrorId] = useState<string | null>(null);
  const [mirrorForm, setMirrorForm] = useState({
    label: '',
    buildTarget: '11.1.0_60257' as '3.4.3_54261' | '11.1.0_60257',
    os: 'windows' as ClientOsTarget,
    deliveryType: 'https' as 'https' | 'torrent' | 'magnet',
    url: '',
    region: 'Frankfurt, DE',
    sizeGb: '94.8',
    sha256: ''
  });
  const [savingMirror, setSavingMirror] = useState<boolean>(false);
  const [confirmDeleteMirrorId, setConfirmDeleteMirrorId] = useState<string | null>(null);

  useEffect(() => {
    setCatalog(initialCatalog);
    setPortalForm(initialCatalog.portal);
  }, [initialCatalog]);

  const fetchCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const res = await fetch('/api/downloads/catalog');
      if (res.ok) {
        const data = await res.json();
        if (data.downloadCatalog) {
          setCatalog(data.downloadCatalog);
          setPortalForm(data.downloadCatalog.portal);
          onSyncState?.({ downloadCatalog: data.downloadCatalog });
        }
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to load client download catalog.'
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, [onSyncState]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Keep selected realm synced when expansion filter narrows to a single expansion
  useEffect(() => {
    if (selectedBuild === '3.4.3_54261') {
      const classic = realms.find((r) => r.version.includes('3.4.3') || r.version.includes('54261'));
      if (classic) setSelectedRealmId(classic.id);
    } else if (selectedBuild === '11.1.0_60257') {
      const retail = realms.find((r) => !r.version.includes('3.4.3') && !r.version.includes('54261'));
      if (retail) setSelectedRealmId(retail.id);
    }
  }, [selectedBuild, realms]);

  useEffect(() => {
    if (selectedOs !== 'all') {
      setScriptOs(selectedOs);
    }
  }, [selectedOs]);

  const activeRealm = useMemo(
    () => realms.find((r) => r.id === selectedRealmId) || realms[0],
    [realms, selectedRealmId]
  );

  const activePortalHost = (portalOverride.trim() || catalog.portal.portalAddress).replace(
    /[^a-zA-Z0-9.-]/g,
    ''
  ) || 'logon.trinity-cluster.net';
  const activePortalPort = catalog.portal.bnetPort || clusterStatus.bnetPort || 1119;

  const isSelectedRealmClassic = activeRealm
    ? activeRealm.version.includes('3.4.3') || activeRealm.version.includes('54261')
    : false;
  const activeBuildNumber = isSelectedRealmClassic ? 54261 : 60257;

  const liveConfigPreview = useMemo(() => {
    const realmName = activeRealm?.name || 'Dalaran';
    return [
      `SET portal "${activePortalHost}"`,
      `SET textLocale "${catalog.portal.defaultLocale}"`,
      `SET audioLocale "${catalog.portal.defaultLocale}"`,
      `SET realmName "${realmName}"`,
      `SET agentUID "${isSelectedRealmClassic ? 'wow_classic' : 'wow'}"`,
      `SET disableAutoRealmSelect "0"`,
      `# BnetServer: ${activePortalHost}:${activePortalPort} · Build ${activeBuildNumber}`
    ].join('\n');
  }, [
    activeRealm,
    activePortalHost,
    activePortalPort,
    catalog.portal.defaultLocale,
    isSelectedRealmClassic,
    activeBuildNumber
  ]);

  const liveScriptPreview = useMemo(() => {
    const realmName = activeRealm?.name || 'Dalaran';
    const arctiumVer = isSelectedRealmClassic ? 'Classic' : 'Retail';
    const exe = isSelectedRealmClassic ? 'WowClassic.exe' : 'Wow.exe';
    if (scriptOs === 'windows') {
      return [
        `@echo off`,
        `if not exist "WTF" mkdir "WTF"`,
        `> "WTF\\Config.wtf" echo SET portal "${activePortalHost}"`,
        `>> "WTF\\Config.wtf" echo SET realmName "${realmName}"`,
        `start "" "Arctium WoW Launcher.exe" --version ${arctiumVer} --staticseed`
      ].join('\n');
    }
    if (scriptOs === 'linux') {
      return [
        `#!/usr/bin/env bash`,
        `mkdir -p "./WTF"`,
        `printf 'SET portal "${activePortalHost}"\\nSET realmName "${realmName}"\\n' > "./WTF/Config.wtf"`,
        `exec "\${WINE_BIN:-wine}" "./Arctium WoW Launcher.exe" --version ${arctiumVer} --staticseed`
      ].join('\n');
    }
    return [
      `#!/usr/bin/env zsh`,
      `mkdir -p "./WTF"`,
      `printf 'SET portal "${activePortalHost}"\\nSET realmName "${realmName}"\\n' > "./WTF/Config.wtf"`,
      `open "./${isSelectedRealmClassic ? 'World of Warcraft Classic.app' : 'World of Warcraft.app'}" # or ${exe}`
    ].join('\n');
  }, [activeRealm, activePortalHost, isSelectedRealmClassic, scriptOs]);

  const filteredReleases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.releases.filter((rel) => {
      if (selectedBuild !== 'all' && rel.buildTarget !== 'multi' && rel.buildTarget !== selectedBuild) {
        return false;
      }
      if (selectedOs !== 'all' && rel.os !== selectedOs) {
        return false;
      }
      if (q) {
        const hay = `${rel.name} ${rel.version} ${rel.changelog} ${rel.buildTarget} ${rel.os}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.releases, selectedBuild, selectedOs, searchQuery]);

  const filteredMirrors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.mirrors.filter((mir) => {
      if (selectedBuild !== 'all' && mir.buildTarget !== selectedBuild) {
        return false;
      }
      if (selectedOs !== 'all' && mir.os !== selectedOs) {
        return false;
      }
      if (q) {
        const hay = `${mir.label} ${mir.region} ${mir.deliveryType} ${mir.buildTarget} ${mir.os}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.mirrors, selectedBuild, selectedOs, searchQuery]);

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setErrorBanner('Clipboard access was denied by the browser.');
    }
  };

  const handleDownloadArtifact = async (
    kind: 'config_wtf' | 'launch_script' | 'launcher_bundle' | 'arctium_bundle',
    opts?: { os?: ClientOsTarget; releaseId?: string; realmId?: number; label?: string }
  ) => {
    const key = `${kind}:${opts?.releaseId || opts?.os || 'default'}`;
    setDownloadingKey(key);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const params = new URLSearchParams();
      params.set('realmId', String(opts?.realmId ?? activeRealm?.id ?? 1));
      params.set('os', opts?.os || scriptOs);
      if (portalOverride.trim()) {
        params.set('portal', portalOverride.trim());
      }
      if (opts?.releaseId) {
        params.set('releaseId', opts.releaseId);
      }
      const res = await fetch(`/api/downloads/artifact/${kind}?${params.toString()}`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ error: 'Download failed' }));
        setErrorBanner(errBody.error || 'Failed to generate download file.');
        return;
      }
      const shaHeader = res.headers.get('X-Artifact-SHA256') || '';
      const filename =
        res.headers.get('X-Artifact-Filename') ||
        (kind === 'config_wtf' ? 'Config.wtf' : 'trinitycore-bundle.txt');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

      setStatusBanner(
        `Downloaded ${filename}${shaHeader ? ` · SHA-256 ${shaHeader.slice(0, 16)}...` : ''}`
      );
      if (opts?.releaseId) {
        await fetchCatalog();
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Network error while streaming artifact.'
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleProbeMirrors = async (mirrorId?: string) => {
    if (mirrorId) {
      setProbingMirrorId(mirrorId);
    } else {
      setProbingAll(true);
    }
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/downloads/mirrors/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mirrorId ? { mirrorId } : {})
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Mirror health probe failed.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setStatusBanner(
        `Mirror check complete: ${data.onlineCount} of ${data.probedCount} mirror(s) online.`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to run live mirror check.'
      );
    } finally {
      setProbingMirrorId(null);
      setProbingAll(false);
    }
  };

  // --- Admin Manager Handlers ---

  const handleSavePortal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPortal(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/downloads/portal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portalForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to update portal configuration.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        setPortalForm(data.downloadCatalog.portal);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setStatusBanner(
        `Updated public client portal to ${data.downloadCatalog.portal.portalAddress}:${data.downloadCatalog.portal.bnetPort}.`
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save portal settings.');
    } finally {
      setSavingPortal(false);
    }
  };

  const resetReleaseForm = () => {
    setEditingReleaseId(null);
    setReleaseForm({
      name: '',
      category: 'launcher',
      version: '',
      channel: 'stable',
      buildTarget: 'multi',
      os: 'windows',
      fileSizeMb: '48.0',
      sha256: '',
      externalUrl: '',
      changelog: '',
      setupNotes: ''
    });
  };

  const handleEditRelease = (rel: LauncherRelease) => {
    setEditingReleaseId(rel.id);
    setReleaseForm({
      name: rel.name,
      category: rel.category,
      version: rel.version,
      channel: rel.channel,
      buildTarget: rel.buildTarget,
      os: rel.os,
      fileSizeMb: String(rel.fileSizeMb),
      sha256: rel.sha256,
      externalUrl: rel.externalUrl || '',
      changelog: rel.changelog,
      setupNotes: rel.setupNotes
    });
    setViewMode('manage');
  };

  const handleSaveRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRelease(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/downloads/releases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingReleaseId || undefined,
          ...releaseForm,
          fileSizeMb: Number(releaseForm.fileSizeMb) || 12.0
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to save release.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setStatusBanner(
        `${editingReleaseId ? 'Updated' : 'Published'} release '${data.release.name}' v${data.release.version}.`
      );
      resetReleaseForm();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error saving release.');
    } finally {
      setSavingRelease(false);
    }
  };

  const handleDeleteRelease = async (id: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/downloads/releases/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to delete release.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setConfirmDeleteReleaseId(null);
      if (editingReleaseId === id) resetReleaseForm();
      setStatusBanner('Release removed from download catalog.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error deleting release.');
    }
  };

  const resetMirrorForm = () => {
    setEditingMirrorId(null);
    setMirrorForm({
      label: '',
      buildTarget: '11.1.0_60257',
      os: 'windows',
      deliveryType: 'https',
      url: '',
      region: 'Frankfurt, DE',
      sizeGb: '94.8',
      sha256: ''
    });
  };

  const handleEditMirror = (mir: ClientMirror) => {
    setEditingMirrorId(mir.id);
    setMirrorForm({
      label: mir.label,
      buildTarget: mir.buildTarget,
      os: mir.os,
      deliveryType: mir.deliveryType,
      url: mir.url,
      region: mir.region,
      sizeGb: String(mir.sizeGb),
      sha256: mir.sha256
    });
    setViewMode('manage');
  };

  const handleSaveMirror = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMirror(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/downloads/mirrors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingMirrorId || undefined,
          ...mirrorForm,
          sizeGb: Number(mirrorForm.sizeGb) || 18.4
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to save client mirror.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setStatusBanner(
        `${editingMirrorId ? 'Updated' : 'Added'} mirror '${data.mirror.label}'.`
      );
      resetMirrorForm();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error saving mirror.');
    } finally {
      setSavingMirror(false);
    }
  };

  const handleDeleteMirror = async (id: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/downloads/mirrors/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Failed to delete mirror.');
        return;
      }
      if (data.downloadCatalog) {
        setCatalog(data.downloadCatalog);
        onSyncState?.({ downloadCatalog: data.downloadCatalog, logs: data.logs });
      }
      setConfirmDeleteMirrorId(null);
      if (editingMirrorId === id) resetMirrorForm();
      setStatusBanner('Mirror removed from download catalog.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error deleting mirror.');
    }
  };

  const resetFilters = () => {
    setSelectedBuild('all');
    setSelectedOs('all');
    setSearchQuery('');
  };

  const onlineMirrorsCount = catalog.mirrors.filter((m) => m.probeStatus === 'online').length;
  const totalDownloads = catalog.releases.reduce((sum, r) => sum + (r.downloadCount || 0), 0);
  const cellPad = isDense ? 'py-2 px-3' : 'py-3 px-4';

  return (
    <div className={isDense ? 'space-y-4' : 'space-y-6'}>
      {/* Top Workspace Header & Mode Switch */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-white tracking-tight text-balance">
              Clients &amp; Launchers Download Center
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 font-mono tabular-nums">
              <span>Portal {catalog.portal.portalAddress}:{activePortalPort}</span>
              <span aria-hidden="true">·</span>
              <span>{catalog.releases.length} Releases</span>
              <span aria-hidden="true">·</span>
              <span>{onlineMirrorsCount}/{catalog.mirrors.length} Mirrors Verified Online</span>
              <span aria-hidden="true">·</span>
              <span>{totalDownloads.toLocaleString()} Bundle Downloads</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mode Switch Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-slate-950/90 border border-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('portal')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'portal'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Portal</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('manage')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'manage'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Manage Releases &amp; Mirrors</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleProbeMirrors()}
              disabled={probingAll || loadingCatalog}
              className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${probingAll ? 'animate-spin' : ''}`} />
              <span>{probingAll ? 'Checking Mirrors...' : 'Check All Mirrors'}</span>
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {statusBanner && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs text-emerald-300">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-mono truncate">{statusBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-slate-400 hover:text-white text-[11px] font-mono whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-300">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-mono truncate">{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-slate-400 hover:text-white text-[11px] font-mono whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {viewMode === 'portal' ? (
        <>
          {/* Filter Toolbar: Expansion + OS + Live Search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Expansion Build Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-900/80 border border-slate-800/80 rounded-xl">
                {(
                  [
                    { id: 'all', label: 'All Builds' },
                    { id: '3.4.3_54261', label: '3.4.3 WotLK Classic' },
                    { id: '11.1.0_60257', label: '11.1.0 The War Within' }
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedBuild(item.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      selectedBuild === item.id
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Operating System Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-900/80 border border-slate-800/80 rounded-xl">
                {(
                  [
                    { id: 'all', label: 'All OS' },
                    { id: 'windows', label: 'Windows' },
                    { id: 'linux', label: 'Linux' },
                    { id: 'macos', label: 'macOS' }
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedOs(item.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      selectedOs === item.id
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Search */}
            <div className="relative min-w-[220px] flex-1 sm:flex-initial sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter releases or mirrors..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-900/80 border border-slate-800/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Focal Section 1: One-Click Connection Pack Generator (Config.wtf & OS Launch Scripts) */}
          <section className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl border ${
                    isSelectedRealmClassic
                      ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400'
                      : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                  }`}
                >
                  {isSelectedRealmClassic ? (
                    <WotlkFrostIcon size={20} />
                  ) : (
                    <TwwTitanIcon size={20} />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Quick-Connect Config &amp; Launch Script Generator
                  </h2>
                  <p className="text-xs text-slate-400">
                    Generates live server-bound <span className="font-mono text-slate-300">WTF/Config.wtf</span> and OS launch wrappers with SHA-256 verification.
                  </p>
                </div>
              </div>

              <div className="text-xs font-mono text-slate-400 tabular-nums">
                Build {activeBuildNumber} · {activeRealm?.name || 'Dalaran'} (:{activeRealm?.port || 8085})
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
              {/* Left Controls (5 cols) */}
              <div className="lg:col-span-5 p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Target Realm
                  </label>
                  <select
                    value={selectedRealmId}
                    onChange={(e) => setSelectedRealmId(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    {realms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {r.version} ({r.rates})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Operating System Launch Wrapper
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['windows', 'linux', 'macos'] as const).map((osOpt) => (
                      <button
                        key={osOpt}
                        type="button"
                        onClick={() => setScriptOs(osOpt)}
                        className={`px-2.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                          scriptOs === osOpt
                            ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {osOpt === 'windows' ? 'Windows .bat' : osOpt === 'linux' ? 'Linux .sh' : 'macOS .cmd'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Portal Hostname Override (Optional)
                  </label>
                  <input
                    type="text"
                    value={portalOverride}
                    onChange={(e) => setPortalOverride(e.target.value)}
                    placeholder={catalog.portal.portalAddress}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-amber-300 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadArtifact('config_wtf', {
                        realmId: activeRealm?.id,
                        os: scriptOs
                      })
                    }
                    disabled={downloadingKey !== null}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <FileCode2 className="w-4 h-4" />
                    <span>
                      {downloadingKey?.startsWith('config_wtf:')
                        ? 'Generating...'
                        : 'Download Config.wtf'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadArtifact('launch_script', {
                        realmId: activeRealm?.id,
                        os: scriptOs
                      })
                    }
                    disabled={downloadingKey !== null}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <span>
                      {downloadingKey?.startsWith('launch_script:')
                        ? 'Generating...'
                        : 'Download Launch Script'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Right Live Preview (7 cols) */}
              <div className="lg:col-span-7 p-6 flex flex-col justify-between bg-slate-950/40">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setPreviewTab('config_wtf')}
                        className={`px-3 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                          previewTab === 'config_wtf'
                            ? 'bg-slate-800 text-amber-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        WTF/Config.wtf
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab('launch_script')}
                        className={`px-3 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap ${
                          previewTab === 'launch_script'
                            ? 'bg-slate-800 text-amber-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {scriptOs === 'windows'
                          ? 'Launch.bat'
                          : scriptOs === 'linux'
                          ? 'launch.sh'
                          : 'Launch.command'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          `preview-${previewTab}`,
                          previewTab === 'config_wtf' ? liveConfigPreview : liveScriptPreview
                        )
                      }
                      className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {copiedId === `preview-${previewTab}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Snippet</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    {previewTab === 'config_wtf' ? liveConfigPreview : liveScriptPreview}
                  </pre>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span>BnetServer TLS: {catalog.portal.enforceTls ? 'Required' : 'Optional'}</span>
                  <span>Default Locale: {catalog.portal.defaultLocale}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Custom Multi-Realm Launcher & Arctium Client Patcher Bundles */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  Custom Launchers &amp; Arctium Client Patchers
                </h2>
                <p className="text-xs text-slate-400">
                  Server-bound launcher manifests and Arctium patcher profiles verified with SHA-256 checksums.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Showing {filteredReleases.length} of {catalog.releases.length} packages
              </span>
            </div>

            {filteredReleases.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-200">
                  No launcher or patcher releases match the active filters.
                </p>
                <p className="text-xs text-slate-400">
                  Clear the build/OS filters or publish a new release from the Manager tab.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('manage')}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
                  >
                    Publish Release
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredReleases.map((rel) => {
                  const isExpanded = expandedReleaseId === rel.id;
                  const isArctium = rel.category === 'arctium_patcher';
                  const isClassicTarget = rel.buildTarget === '3.4.3_54261';
                  const artifactKind = isArctium ? 'arctium_bundle' : 'launcher_bundle';
                  const dlKey = `${artifactKind}:${rel.id}`;

                  return (
                    <article
                      key={rel.id}
                      className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className={isArctium ? 'text-cyan-400 font-semibold' : 'text-amber-400 font-semibold'}>
                                {isArctium ? 'Arctium Client Patcher' : 'Multi-Realm Launcher'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>v{rel.version}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{rel.channel}</span>
                            </div>
                            <h3 className="text-sm font-bold text-white mt-1 truncate">
                              {rel.name}
                            </h3>
                          </div>

                          <div className="text-right font-mono text-xs text-slate-300 tabular-nums shrink-0">
                            <div>{rel.fileSizeMb.toFixed(1)} MB</div>
                            <div className="text-[11px] text-slate-500">
                              {rel.downloadCount.toLocaleString()} downloads
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 font-mono">
                          <span className={isClassicTarget ? 'text-cyan-300' : 'text-slate-300'}>
                            {formatBuildLabel(rel.buildTarget)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatOsLabel(rel.os)}</span>
                          <span aria-hidden="true">·</span>
                          <span>Published {rel.publishedAt}</span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          {rel.changelog}
                        </p>

                        {/* SHA-256 Digest Row */}
                        <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2 text-[11px] font-mono">
                          <div className="flex items-center gap-1.5 text-slate-400 min-w-0">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="truncate">SHA-256: {rel.sha256}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyText(`sha-${rel.id}`, rel.sha256)}
                            className="text-slate-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
                          >
                            {copiedId === `sha-${rel.id}` ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="pt-2 border-t border-slate-800/70 text-xs text-slate-300 space-y-1">
                            <div className="font-semibold text-slate-200">Setup Instructions</div>
                            <p className="text-slate-400 leading-relaxed">{rel.setupNotes}</p>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedReleaseId(isExpanded ? null : rel.id)}
                          className="text-xs font-medium text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              <span>Hide Setup Notes</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              <span>Setup Notes</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-2">
                          {rel.externalUrl && isSafeLinkHref(rel.externalUrl) && (
                            <a
                              href={rel.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Mirror Link</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadArtifact(artifactKind, {
                                os: rel.os,
                                releaseId: rel.id
                              })
                            }
                            disabled={downloadingKey !== null}
                            className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {downloadingKey === dlKey ? 'Preparing...' : 'Download Bundle'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: Full Game Client Mirrors & Magnet/Torrent Matrix */}
          <section className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Full Game Client Mirrors &amp; BitTorrent Magnets
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Direct HTTPS archives and P2P Magnet links for 3.4.3 (Build 54261) and 11.1.0 (Build 60257) with live origin probing.
                </p>
              </div>
              <div className="text-xs font-mono text-slate-400 tabular-nums">
                {filteredMirrors.length} of {catalog.mirrors.length} Mirrors Shown
              </div>
            </div>

            {filteredMirrors.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-200">
                  No client mirrors match the current filter selection.
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('manage')}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
                  >
                    Add Mirror
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className={cellPad}>Mirror &amp; Expansion</th>
                      <th className={cellPad}>Platform &amp; Region</th>
                      <th className={`${cellPad} text-right`}>Archive Size</th>
                      <th className={cellPad}>Live Health</th>
                      <th className={cellPad}>SHA-256</th>
                      <th className={`${cellPad} text-right`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredMirrors.map((mir) => {
                      const isProbingThis = probingMirrorId === mir.id;
                      const isMagnet = mir.deliveryType === 'magnet';
                      const isClassicMir = mir.buildTarget === '3.4.3_54261';
                      const statusColor =
                        mir.probeStatus === 'online'
                          ? 'text-emerald-400'
                          : mir.probeStatus === 'degraded'
                          ? 'text-amber-400'
                          : mir.probeStatus === 'offline'
                          ? 'text-rose-400'
                          : 'text-slate-400';
                      const statusLabel =
                        mir.probeStatus === 'online'
                          ? mir.rttMs
                            ? `Online · ${mir.rttMs}ms`
                            : 'Online'
                          : mir.probeStatus === 'degraded'
                          ? `Degraded${mir.httpStatus ? ` · HTTP ${mir.httpStatus}` : ''}`
                          : mir.probeStatus === 'offline'
                          ? 'Offline'
                          : 'Unchecked';

                      return (
                        <tr key={mir.id} className="hover:bg-slate-800/35 transition-colors">
                          <td className={cellPad}>
                            <div className="font-semibold text-white">{mir.label}</div>
                            <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2">
                              <span className={isClassicMir ? 'text-cyan-400' : 'text-amber-300'}>
                                {formatBuildLabel(mir.buildTarget)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="uppercase">{mir.deliveryType}</span>
                            </div>
                          </td>

                          <td className={`${cellPad} font-mono text-slate-300 whitespace-nowrap`}>
                            <div>{formatOsLabel(mir.os)}</div>
                            <div className="text-[11px] text-slate-500">{mir.region}</div>
                          </td>

                          <td className={`${cellPad} text-right font-mono tabular-nums text-slate-200 whitespace-nowrap`}>
                            {mir.sizeGb.toFixed(1)} GB
                          </td>

                          <td className={`${cellPad} font-mono whitespace-nowrap`}>
                            <div className={`font-semibold tabular-nums ${statusColor}`}>
                              {statusLabel}
                            </div>
                            <div
                              className="text-[11px] text-slate-500 max-w-[200px] truncate"
                              title={mir.probeMessage || mir.lastCheckedAt || 'Not yet probed'}
                            >
                              {mir.probeMessage || (mir.lastCheckedAt ? `Checked ${mir.lastCheckedAt}` : 'Run Check Mirror')}
                            </div>
                          </td>

                          <td className={`${cellPad} font-mono text-slate-400 whitespace-nowrap`}>
                            <button
                              type="button"
                              onClick={() => handleCopyText(`msha-${mir.id}`, mir.sha256)}
                              className="hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                              title={`Copy full SHA-256: ${mir.sha256}`}
                            >
                              <span>{mir.sha256.slice(0, 12)}...</span>
                              {copiedId === `msha-${mir.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </td>

                          <td className={`${cellPad} text-right whitespace-nowrap`}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleProbeMirrors(mir.id)}
                                disabled={isProbingThis || probingAll}
                                className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                                title="Run live reachability check"
                              >
                                <RefreshCw className={`w-3 h-3 ${isProbingThis ? 'animate-spin text-amber-400' : ''}`} />
                                <span>{isProbingThis ? 'Checking' : 'Probe'}</span>
                              </button>

                              {isMagnet ? (
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(`mag-${mir.id}`, mir.url)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:text-slate-950 bg-amber-400/10 hover:bg-amber-400 border border-amber-400/30 rounded-lg transition-colors inline-flex items-center gap-1"
                                >
                                  {copiedId === `mag-${mir.id}` ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      <span>Magnet Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Magnet className="w-3 h-3" />
                                      <span>Copy Magnet</span>
                                    </>
                                  )}
                                </button>
                              ) : isSafeLinkHref(mir.url) ? (
                                <a
                                  href={resolveMirrorHref(mir.url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors inline-flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Download</span>
                                </a>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : (
        /* OPERATOR RELEASE & MIRROR MANAGER */
        <div className="space-y-6">
          {/* Manager Section 1: Public Portal Connection Settings */}
          <form
            onSubmit={handleSavePortal}
            className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-amber-400" />
                  <span>Public Portal &amp; Auto-Config Settings</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  All generated Config.wtf files, OS launch scripts, and launcher manifests automatically inherit these values.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Last updated {catalog.portal.updatedAt}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Public Portal Hostname (SET portal)
                </label>
                <input
                  type="text"
                  required
                  value={portalForm.portalAddress}
                  onChange={(e) =>
                    setPortalForm((prev) => ({ ...prev, portalAddress: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-amber-300 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  BnetServer Port
                </label>
                <input
                  type="number"
                  min={1}
                  max={65535}
                  required
                  value={portalForm.bnetPort}
                  onChange={(e) =>
                    setPortalForm((prev) => ({ ...prev, bnetPort: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Default Client Locale
                </label>
                <select
                  value={portalForm.defaultLocale}
                  onChange={(e) =>
                    setPortalForm((prev) => ({
                      ...prev,
                      defaultLocale: e.target.value as DownloadCatalog['portal']['defaultLocale']
                    }))
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  {(['enUS', 'enGB', 'deDE', 'frFR', 'esES', 'ruRU'] as const).map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={portalForm.enforceTls}
                  onChange={(e) =>
                    setPortalForm((prev) => ({ ...prev, enforceTls: e.target.checked }))
                  }
                  className="rounded border-slate-700 bg-slate-950 text-amber-400 focus:ring-0"
                />
                <span>Enforce Battle.net TLS certificate validation in launcher manifests</span>
              </label>

              <button
                type="submit"
                disabled={savingPortal}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {savingPortal ? 'Saving Portal...' : 'Save Portal Config'}
              </button>
            </div>
          </form>

          {/* Manager Section 2: Launcher & Arctium Patcher Release Manager */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveRelease}
              className="xl:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-amber-400" />
                  <span>{editingReleaseId ? 'Edit Release' : 'Publish Launcher / Patcher Release'}</span>
                </h2>
                {editingReleaseId && (
                  <button
                    type="button"
                    onClick={resetReleaseForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Release Title
                  </label>
                  <input
                    type="text"
                    required
                    value={releaseForm.name}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="TrinityCore Multi-Realm Launcher"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={releaseForm.category}
                    onChange={(e) =>
                      setReleaseForm((p) => ({
                        ...p,
                        category: e.target.value as 'launcher' | 'arctium_patcher'
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="launcher">Multi-Realm Launcher</option>
                    <option value="arctium_patcher">Arctium Client Patcher</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Version</label>
                  <input
                    type="text"
                    required
                    value={releaseForm.version}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, version: e.target.value }))}
                    placeholder="2.4.1"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-amber-300 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Build</label>
                  <select
                    value={releaseForm.buildTarget}
                    onChange={(e) =>
                      setReleaseForm((p) => ({
                        ...p,
                        buildTarget: e.target.value as ClientBuildTarget
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="multi">Multi-Build (3.4.3 &amp; 11.1.0)</option>
                    <option value="3.4.3_54261">3.4.3 (Build 54261)</option>
                    <option value="11.1.0_60257">11.1.0 (Build 60257)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">OS Target</label>
                  <select
                    value={releaseForm.os}
                    onChange={(e) =>
                      setReleaseForm((p) => ({ ...p, os: e.target.value as ClientOsTarget }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="windows">Windows x64</option>
                    <option value="linux">Linux / Steam Deck</option>
                    <option value="macos">macOS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Channel</label>
                  <select
                    value={releaseForm.channel}
                    onChange={(e) =>
                      setReleaseForm((p) => ({
                        ...p,
                        channel: e.target.value as 'stable' | 'beta'
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="stable">Stable</option>
                    <option value="beta">Beta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Size (MB)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={releaseForm.fileSizeMb}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, fileSizeMb: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    External Download Mirror URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={releaseForm.externalUrl}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, externalUrl: e.target.value }))}
                    placeholder="https://cdn.example.net/launcher-v2.4.1.zip"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    SHA-256 Checksum (Auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={releaseForm.sha256}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, sha256: e.target.value }))}
                    placeholder="64-character hex digest"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Changelog</label>
                  <textarea
                    rows={2}
                    value={releaseForm.changelog}
                    onChange={(e) => setReleaseForm((p) => ({ ...p, changelog: e.target.value }))}
                    placeholder="What changed in this release..."
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingRelease}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {savingRelease
                    ? 'Saving...'
                    : editingReleaseId
                    ? 'Save Release Changes'
                    : 'Publish Release'}
                </span>
              </button>
            </form>

            {/* Existing Releases Inventory */}
            <div className="xl:col-span-7 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Published Releases</h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {catalog.releases.length} active
                </span>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className={cellPad}>Release</th>
                      <th className={cellPad}>Build / OS</th>
                      <th className={`${cellPad} text-right`}>Downloads</th>
                      <th className={`${cellPad} text-right`}>Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {catalog.releases.map((rel) => (
                      <tr key={rel.id} className="hover:bg-slate-800/35 transition-colors">
                        <td className={cellPad}>
                          <div className="font-semibold text-white">{rel.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            v{rel.version} · {rel.channel} · {rel.fileSizeMb.toFixed(1)} MB
                          </div>
                        </td>
                        <td className={`${cellPad} font-mono text-slate-300 whitespace-nowrap`}>
                          <div>{rel.buildTarget}</div>
                          <div className="text-[11px] text-slate-500">{formatOsLabel(rel.os)}</div>
                        </td>
                        <td className={`${cellPad} text-right font-mono tabular-nums text-slate-300`}>
                          {rel.downloadCount.toLocaleString()}
                        </td>
                        <td className={`${cellPad} text-right whitespace-nowrap`}>
                          {confirmDeleteReleaseId === rel.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteRelease(rel.id)}
                                className="px-2 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteReleaseId(null)}
                                className="p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditRelease(rel)}
                                title="Edit release"
                                className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteReleaseId(rel.id)}
                                title="Delete release"
                                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Manager Section 3: Full Client Mirror Manager */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveMirror}
              className="xl:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-amber-400" />
                  <span>{editingMirrorId ? 'Edit Client Mirror' : 'Register Full Client Mirror'}</span>
                </h2>
                {editingMirrorId && (
                  <button
                    type="button"
                    onClick={resetMirrorForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mirror Label
                  </label>
                  <input
                    type="text"
                    required
                    value={mirrorForm.label}
                    onChange={(e) => setMirrorForm((p) => ({ ...p, label: e.target.value }))}
                    placeholder="EU-West Edge CDN · 11.1.0 (60257)"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Build</label>
                  <select
                    value={mirrorForm.buildTarget}
                    onChange={(e) =>
                      setMirrorForm((p) => ({
                        ...p,
                        buildTarget: e.target.value as '3.4.3_54261' | '11.1.0_60257'
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="11.1.0_60257">11.1.0 (Build 60257)</option>
                    <option value="3.4.3_54261">3.4.3 (Build 54261)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Protocol</label>
                  <select
                    value={mirrorForm.deliveryType}
                    onChange={(e) =>
                      setMirrorForm((p) => ({
                        ...p,
                        deliveryType: e.target.value as 'https' | 'torrent' | 'magnet'
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="https">Direct HTTPS</option>
                    <option value="torrent">.torrent File</option>
                    <option value="magnet">Magnet URI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">OS</label>
                  <select
                    value={mirrorForm.os}
                    onChange={(e) =>
                      setMirrorForm((p) => ({ ...p, os: e.target.value as ClientOsTarget }))
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="windows">Windows x64</option>
                    <option value="linux">Linux / Steam Deck</option>
                    <option value="macos">macOS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Size (GB)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={mirrorForm.sizeGb}
                    onChange={(e) => setMirrorForm((p) => ({ ...p, sizeGb: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Region</label>
                  <input
                    type="text"
                    value={mirrorForm.region}
                    onChange={(e) => setMirrorForm((p) => ({ ...p, region: e.target.value }))}
                    placeholder="Frankfurt, DE"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Download URL or Magnet URI
                  </label>
                  <input
                    type="text"
                    required
                    value={mirrorForm.url}
                    onChange={(e) => setMirrorForm((p) => ({ ...p, url: e.target.value }))}
                    placeholder="https://cdn.example.net/WoW_11.1.0_60257.7z or magnet:?xt=urn:btih:..."
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-amber-300 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Archive SHA-256 (Optional)
                  </label>
                  <input
                    type="text"
                    value={mirrorForm.sha256}
                    onChange={(e) => setMirrorForm((p) => ({ ...p, sha256: e.target.value }))}
                    placeholder="64-character hex digest"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingMirror}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {savingMirror
                    ? 'Saving...'
                    : editingMirrorId
                    ? 'Save Mirror Changes'
                    : 'Register Mirror'}
                </span>
              </button>
            </form>

            {/* Registered Mirrors Table */}
            <div className="xl:col-span-7 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Configured Client Mirrors</h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {catalog.mirrors.length} registered
                </span>
              </div>
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className={cellPad}>Mirror</th>
                      <th className={cellPad}>Health</th>
                      <th className={`${cellPad} text-right`}>Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {catalog.mirrors.map((mir) => (
                      <tr key={mir.id} className="hover:bg-slate-800/35 transition-colors">
                        <td className={cellPad}>
                          <div className="font-semibold text-white">{mir.label}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {mir.buildTarget} · {mir.deliveryType.toUpperCase()} · {mir.region} · {mir.sizeGb.toFixed(1)} GB
                          </div>
                        </td>
                        <td className={`${cellPad} font-mono whitespace-nowrap`}>
                          <span
                            className={
                              mir.probeStatus === 'online'
                                ? 'text-emerald-400 font-semibold'
                                : mir.probeStatus === 'degraded'
                                ? 'text-amber-400 font-semibold'
                                : mir.probeStatus === 'offline'
                                ? 'text-rose-400 font-semibold'
                                : 'text-slate-400'
                            }
                          >
                            {mir.probeStatus.toUpperCase()}
                            {mir.rttMs ? ` (${mir.rttMs}ms)` : ''}
                          </span>
                        </td>
                        <td className={`${cellPad} text-right whitespace-nowrap`}>
                          {confirmDeleteMirrorId === mir.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteMirror(mir.id)}
                                className="px-2 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMirrorId(null)}
                                className="p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleProbeMirrors(mir.id)}
                                disabled={probingMirrorId === mir.id || probingAll}
                                title="Probe mirror now"
                                className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <RefreshCw
                                  className={`w-3.5 h-3.5 ${
                                    probingMirrorId === mir.id ? 'animate-spin text-amber-400' : ''
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditMirror(mir)}
                                title="Edit mirror"
                                className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMirrorId(mir.id)}
                                title="Delete mirror"
                                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
