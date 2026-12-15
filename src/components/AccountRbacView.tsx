import React, { useState } from 'react';
import { AccountRecord, BanEntry, Realm } from '../types/cluster';
import {
  Shield,
  UserPlus,
  Ban,
  CheckCircle2,
  KeyRound,
  Search,
  Unlock,
  AlertOctagon
} from 'lucide-react';

interface AccountRbacViewProps {
  accounts: AccountRecord[];
  bans: BanEntry[];
  realms: Realm[];
  onUpdateRbac: (payload: {
    accountId?: number;
    username?: string;
    email?: string;
    securityLevel: number;
    realmIdAccess: number;
    rbacPermissions: number[];
  }) => Promise<void>;
  onIssueBan: (payload: {
    type: 'account' | 'ip';
    target: string;
    duration: string;
    reason: string;
  }) => Promise<void>;
  onLiftBan: (payload: { banId?: string; accountId?: number }) => Promise<void>;
}

export const AccountRbacView: React.FC<AccountRbacViewProps> = ({
  accounts,
  bans,
  realms,
  onUpdateRbac,
  onIssueBan,
  onLiftBan
}) => {
  const [search, setSearch] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<number>(accounts[0]?.id || 1);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create Account State
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSecLevel, setNewSecLevel] = useState<number>(0);

  // Issue Ban State
  const [banType, setBanType] = useState<'account' | 'ip'>('account');
  const [banTarget, setBanTarget] = useState('');
  const [banDuration, setBanDuration] = useState('7 Days');
  const [banReason, setBanReason] = useState('Warden Anticheat / ToS Violation');

  const filteredAccounts = accounts.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.username.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.lastIp.toLowerCase().includes(q)
    );
  });

  const selectedAccount =
    accounts.find((a) => a.id === selectedAccountId) || filteredAccounts[0] || accounts[0];

  const rbacRoleCatalog = [
    { id: 192, label: 'Role 192: Administrator (Full Console & DB Reload)' },
    { id: 193, label: 'Role 193: Game Master (.tele, .ticket, .ban, .modify)' },
    { id: 194, label: 'Role 194: Moderator (.announce, .mute, .kick)' },
    { id: 195, label: 'Role 195: Standard Player (Chat, Mail, Dungeon Finder)' }
  ];

  const showToast = (msg: string) => {
    setFeedback(msg);
  };

  const handleToggleRole = async (roleId: number) => {
    if (!selectedAccount) return;
    const hasRole = selectedAccount.rbacPermissions.includes(roleId);
    const nextRoles = hasRole
      ? selectedAccount.rbacPermissions.filter((r) => r !== roleId)
      : [...selectedAccount.rbacPermissions, roleId].sort((a, b) => a - b);

    await onUpdateRbac({
      accountId: selectedAccount.id,
      securityLevel: selectedAccount.securityLevel,
      realmIdAccess: selectedAccount.realmIdAccess,
      rbacPermissions: nextRoles
    });
    showToast(`Updated RBAC permissions for ${selectedAccount.username}.`);
  };

  const handleChangeSecLevel = async (secLevel: number, realmScope: number) => {
    if (!selectedAccount) return;
    const defaultRoles =
      secLevel === 3
        ? [192, 193, 194, 195]
        : secLevel === 2
        ? [193, 194, 195]
        : secLevel === 1
        ? [194, 195]
        : [195];

    await onUpdateRbac({
      accountId: selectedAccount.id,
      securityLevel: secLevel,
      realmIdAccess: realmScope,
      rbacPermissions: defaultRoles
    });
    showToast(
      `Assigned SecurityLevel ${secLevel} to ${selectedAccount.username} in auth.account_access.`
    );
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    await onUpdateRbac({
      username: newUsername.trim().toUpperCase(),
      email: newEmail.trim() || `${newUsername.trim().toLowerCase()}@trinitycore.local`,
      securityLevel: newSecLevel,
      realmIdAccess: -1,
      rbacPermissions: newSecLevel >= 2 ? [193, 194, 195] : [195]
    });
    showToast(`Provisioned SRP6 account '${newUsername.trim().toUpperCase()}' in auth.account.`);
    setNewUsername('');
    setNewEmail('');
  };

  const handleCreateBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banTarget.trim()) return;
    await onIssueBan({
      type: banType,
      target: banTarget.trim(),
      duration: banDuration,
      reason: banReason
    });
    showToast(`Enforced ${banType.toUpperCase()} ban on '${banTarget.trim()}'.`);
    setBanTarget('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white tracking-tight">
          Centralized Account RBAC & Security Administration
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Manage <span className="font-mono text-amber-300">auth.account</span> SRP6 records, <span className="font-mono text-amber-300">auth.account_access</span> GM Security Levels, <span className="font-mono text-amber-300">rbac_account_permissions</span> grants, and cluster-wide IP/Account bans.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-300 hover:text-white font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Accounts Table + RBAC Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Accounts Directory & Create Account */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-white">
                Registered Cluster Accounts ({accounts.length})
              </h3>
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search username, email, or IP..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">Username</th>
                    <th className="py-2.5 px-4">SecLevel</th>
                    <th className="py-2.5 px-4">Realm Scope</th>
                    <th className="py-2.5 px-4">Last IP</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredAccounts.map((acc) => {
                    const isSelected = selectedAccount?.id === acc.id;
                    return (
                      <tr
                        key={acc.id}
                        onClick={() => setSelectedAccountId(acc.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 px-4 text-slate-400 tabular-nums">#{acc.id}</td>
                        <td className="py-2.5 px-4 font-sans font-bold text-white">
                          {acc.username}
                          <div className="text-[11px] font-normal text-slate-400">
                            {acc.email}
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={
                              acc.securityLevel >= 3
                                ? 'text-amber-300 font-bold'
                                : acc.securityLevel === 2
                                ? 'text-cyan-400 font-semibold'
                                : acc.securityLevel === 1
                                ? 'text-emerald-400 font-medium'
                                : 'text-slate-400'
                            }
                          >
                            Lv {acc.securityLevel}{' '}
                            {acc.securityLevel === 3
                              ? '(Admin)'
                              : acc.securityLevel === 2
                              ? '(GM)'
                              : acc.securityLevel === 1
                              ? '(Mod)'
                              : '(Player)'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-300">
                          {acc.realmIdAccess === -1
                            ? 'All Realms (-1)'
                            : `Realm #${acc.realmIdAccess}`}
                        </td>
                        <td className="py-2.5 px-4 text-slate-400 tabular-nums">{acc.lastIp}</td>
                        <td className="py-2.5 px-4 font-sans">
                          {acc.banned ? (
                            <span className="text-red-400 font-semibold">Banned</span>
                          ) : (
                            <span className="text-emerald-400 font-medium">Active</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Provision New SRP6 Account */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center gap-2 text-amber-400 mb-3">
              <UserPlus className="w-4 h-4" />
              <h3 className="text-sm font-bold text-white">
                Provision New SRP6 Account (auth.account)
              </h3>
            </div>
            <form onSubmit={handleCreateAccount} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="USERNAME (e.g. ARTHAS)"
                className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono uppercase focus:outline-none focus:border-amber-400"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email address"
                className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
              />
              <select
                value={newSecLevel}
                onChange={(e) => setNewSecLevel(Number(e.target.value))}
                className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
              >
                <option value={0}>SecLevel 0 (Player)</option>
                <option value={1}>SecLevel 1 (Moderator)</option>
                <option value={2}>SecLevel 2 (Game Master)</option>
                <option value={3}>SecLevel 3 (Administrator)</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>

        {/* Right: Selected Account RBAC Inspector & Ban Controls */}
        <div className="lg:col-span-5 space-y-6">
          {selectedAccount && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white">
                    RBAC Inspector · {selectedAccount.username}
                  </h3>
                  <div className="text-xs font-mono text-slate-400">
                    Account ID #{selectedAccount.id} · Last Login: {selectedAccount.lastLogin}
                  </div>
                </div>
                {selectedAccount.banned && (
                  <button
                    onClick={() => onLiftBan({ accountId: selectedAccount.id })}
                    className="px-2.5 py-1 text-xs font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Unban Account</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    GM SecurityLevel
                  </label>
                  <select
                    value={selectedAccount.securityLevel}
                    onChange={(e) =>
                      handleChangeSecLevel(
                        Number(e.target.value),
                        selectedAccount.realmIdAccess
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value={0}>0 · Player</option>
                    <option value={1}>1 · Moderator</option>
                    <option value={2}>2 · Game Master</option>
                    <option value={3}>3 · Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    RealmID Access Scope
                  </label>
                  <select
                    value={selectedAccount.realmIdAccess}
                    onChange={(e) =>
                      handleChangeSecLevel(
                        selectedAccount.securityLevel,
                        Number(e.target.value)
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value={-1}>-1 · All Cluster Realms</option>
                    {realms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} · {r.name} Only
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-400 mb-2">
                  Granted RBAC Role Presets (auth.rbac_account_permissions):
                </div>
                <div className="space-y-2">
                  {rbacRoleCatalog.map((role) => {
                    const granted = selectedAccount.rbacPermissions.includes(role.id);
                    return (
                      <label
                        key={role.id}
                        className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-xs cursor-pointer hover:border-slate-700"
                      >
                        <span className="text-slate-200 font-mono">{role.label}</span>
                        <input
                          type="checkbox"
                          checked={granted}
                          onChange={() => handleToggleRole(role.id)}
                          className="rounded border-slate-700 bg-slate-900 text-amber-400"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Active Ban Ledger & Issue Ban Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-red-400">
              <Ban className="w-4 h-4" />
              <h3 className="text-sm font-bold text-white">
                Ban Administration Ledger (account_banned / ip_banned)
              </h3>
            </div>

            <form onSubmit={handleCreateBan} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={banType}
                  onChange={(e) => setBanType(e.target.value as 'account' | 'ip')}
                  className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="account">Account Ban</option>
                  <option value="ip">IP Address Ban</option>
                </select>
                <input
                  type="text"
                  value={banTarget}
                  onChange={(e) => setBanTarget(e.target.value)}
                  placeholder={banType === 'account' ? 'USERNAME' : '203.0.113.88'}
                  className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  value={banDuration}
                  onChange={(e) => setBanDuration(e.target.value)}
                  placeholder="7 Days / Perm"
                  className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Audit ban reason..."
                  className="flex-1 px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors whitespace-nowrap"
                >
                  Enforce Ban
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pt-2 border-t border-slate-800">
              {bans.map((b) => (
                <div
                  key={b.id}
                  className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="uppercase text-slate-400">[{b.type}]</span>
                      <span className="text-white font-bold">{b.target}</span>
                      <span className={b.active ? 'text-red-400' : 'text-slate-500'}>
                        {b.active ? 'ACTIVE' : 'EXPIRED/LIFTED'}
                      </span>
                    </div>
                    <div className="text-slate-400 mt-1">{b.banReason}</div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      By {b.bannedBy} · Unban: {b.unbanDate}
                    </div>
                  </div>
                  {b.active && (
                    <button
                      onClick={() => onLiftBan({ banId: b.id, accountId: b.accountId })}
                      className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 rounded transition-colors shrink-0"
                    >
                      Lift Ban
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
