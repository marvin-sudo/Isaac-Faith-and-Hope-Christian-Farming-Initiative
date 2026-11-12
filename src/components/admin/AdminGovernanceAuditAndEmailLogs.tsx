import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Mail, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  FileText, 
  RefreshCw, 
  Search, 
  Eye, 
  Edit3, 
  Check, 
  X,
  ExternalLink,
  Send
} from 'lucide-react';
import { 
  AuditLogItem, 
  EmailLogItem, 
  GovernanceSettingsData, 
  fetchAdminAuditLogs, 
  fetchAdminEmailLogs, 
  retryAdminEmail, 
  fetchAdminSettings, 
  updateAdminSettings 
} from '../../services/governanceApi';

interface AdminGovernanceAuditAndEmailLogsProps {
  adminKey?: string;
}

export const AdminGovernanceAuditAndEmailLogs: React.FC<AdminGovernanceAuditAndEmailLogsProps> = ({
  adminKey = '1234',
}) => {
  const [activeTab, setActiveTab] = useState<'emails' | 'audit' | 'settings'>('emails');
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [settings, setSettings] = useState<GovernanceSettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Search filters
  const [emailSearch, setEmailSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');

  // Selected email full body view
  const [viewingEmail, setViewingEmail] = useState<EmailLogItem | null>(null);

  // Settings edit
  const [editAdminEmail, setEditAdminEmail] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [audits, emails, sets] = await Promise.all([
        fetchAdminAuditLogs(adminKey),
        fetchAdminEmailLogs(adminKey),
        fetchAdminSettings(adminKey),
      ]);
      setAuditLogs(audits);
      setEmailLogs(emails);
      setSettings(sets);
      if (sets) {
        setEditAdminEmail(sets.adminNotificationEmail);
      }
    } catch (err) {
      console.error('Failed to load logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [adminKey]);

  const handleRetryEmail = async (id: string) => {
    try {
      await retryAdminEmail(adminKey, id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to retry email delivery.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAdminEmail.trim()) return;

    setSavingSettings(true);
    setSettingsMessage(null);
    try {
      const updated = await updateAdminSettings(adminKey, {
        adminNotificationEmail: editAdminEmail.trim().toLowerCase(),
      });
      setSettings(updated);
      setSettingsMessage('Governance settings updated successfully.');
      setTimeout(() => setSettingsMessage(null), 3000);
    } catch (err: any) {
      setSettingsMessage(err.message || 'Failed to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredEmails = emailLogs.filter((e) => {
    const q = emailSearch.toLowerCase();
    return (
      e.to.toLowerCase().includes(q) ||
      e.subject.toLowerCase().includes(q) ||
      e.bodyPreview.toLowerCase().includes(q) ||
      e.emailType.toLowerCase().includes(q)
    );
  });

  const filteredAudits = auditLogs.filter((a) => {
    const q = auditSearch.toLowerCase();
    return (
      a.actor.toLowerCase().includes(q) ||
      a.action.toLowerCase().includes(q) ||
      a.details.toLowerCase().includes(q) ||
      a.targetType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <div className="text-xs uppercase font-mono tracking-wider text-emerald-800 font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Compliance, Security &amp; Communications</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1">
            Audit Trails &amp; Transactional Email Logs
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Immutable audit record of all document administrative actions, security authorizations, and verified email notifications.
          </p>
        </div>

        <button
          onClick={loadData}
          className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:text-stone-900 hover:bg-stone-50 transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('emails')}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'emails'
              ? 'border-[#164E33] text-[#164E33]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Email Dispatch Logs ({emailLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'audit'
              ? 'border-[#164E33] text-[#164E33]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Immutable Audit Logs ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-3 transition-colors border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'settings'
              ? 'border-[#164E33] text-[#164E33]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Notification &amp; Security Settings</span>
        </button>
      </div>

      {/* Tab 1: Email Dispatch Logs */}
      {activeTab === 'emails' && (
        <div className="space-y-4">
          {/* Active Admin Notification Box */}
          <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-mono tracking-wider text-emerald-800 font-bold">
                  Configured Admin Notification Recipient
                </div>
                <div className="font-mono font-bold text-stone-900 text-sm">
                  {settings?.adminNotificationEmail || 'levidynamic43@gmail.com'}
                </div>
              </div>
            </div>
            <span className="text-[11px] text-emerald-800 font-medium bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
              Receives instant alerts on all new document requests
            </span>
          </div>

          {/* Search bar */}
          <div className="bg-white p-3 rounded-2xl border border-stone-200 flex items-center gap-2 text-xs">
            <Search className="w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={emailSearch}
              onChange={(e) => setEmailSearch(e.target.value)}
              placeholder="Filter by recipient email, subject, or message content..."
              className="w-full bg-transparent focus:outline-none"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Subject &amp; Preview</th>
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredEmails.map((log) => (
                    <tr key={log.id} className="hover:bg-stone-50/60">
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-900">
                        {log.to}
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-semibold">
                          {log.emailType}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 max-w-sm">
                        <div className="font-semibold text-stone-900 truncate">{log.subject}</div>
                        <div className="text-[11px] text-stone-500 truncate">{log.bodyPreview}</div>
                      </td>

                      <td className="py-3.5 px-3 text-stone-500 font-mono text-[11px] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-700" />
                          <span>{log.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewingEmail(log)}
                            className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                            title="View Full Email Body"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleRetryEmail(log.id)}
                            className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                            title="Resend / Retry Delivery"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-2xl border border-stone-200 flex items-center gap-2 text-xs">
            <Search className="w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Search audit trail by actor, action, details..."
              className="w-full bg-transparent focus:outline-none"
            />
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-3">Actor</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Target</th>
                    <th className="py-3 px-4">Event Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredAudits.map((a) => (
                    <tr key={a.id} className="hover:bg-stone-50/60 font-mono text-[11px]">
                      <td className="py-3.5 px-4 text-stone-500 whitespace-nowrap">
                        {new Date(a.timestamp).toLocaleString()}
                      </td>

                      <td className="py-3.5 px-3 font-bold text-stone-900">
                        {a.actor}
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-100 font-semibold text-[10px]">
                          {a.action}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-stone-600">
                        {a.targetType}: {a.targetId}
                      </td>

                      <td className="py-3.5 px-4 text-stone-800 font-sans text-xs">
                        {a.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Settings */}
      {activeTab === 'settings' && (
        <div className="bg-white p-6 rounded-3xl border border-stone-200 max-w-xl space-y-5">
          <div>
            <h3 className="font-serif font-bold text-lg text-stone-900">
              Governance System &amp; Email Settings
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              Configure the destination for administrator review notifications and security policies.
            </p>
          </div>

          {settingsMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{settingsMessage}</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-stone-800">
                Administrator Notification Email Address
              </label>
              <input
                type="email"
                required
                value={editAdminEmail}
                onChange={(e) => setEditAdminEmail(e.target.value)}
                placeholder="e.g. levidynamic43@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <p className="text-[11px] text-stone-500">
                All public access requests trigger a high-priority alert to this email address. Initial test recipient: <span className="font-semibold text-stone-800">levidynamic43@gmail.com</span>.
              </p>
            </div>

            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-[11px] text-stone-600">
              <div className="font-bold text-stone-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Enforced Security Rules</span>
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li>Access link tokens expire automatically after exactly 24 hours.</li>
                <li>Possession of the URL alone is insufficient: email identity verification is required.</li>
                <li>Document files are stored in server-side private directories and never directly exposed.</li>
                <li>Audit logging is immutable and non-destructive.</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      )}

      {/* Full Email Body Modal */}
      {viewingEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#0B2E1D] text-white p-5 flex items-start justify-between shrink-0">
              <div>
                <div className="text-[10px] font-mono text-emerald-300">
                  To: {viewingEmail.to}
                </div>
                <h3 className="font-serif font-bold text-base mt-0.5">{viewingEmail.subject}</h3>
              </div>
              <button onClick={() => setViewingEmail(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs font-mono bg-stone-50/70">
              <div className="whitespace-pre-wrap text-stone-800 bg-white p-4 rounded-xl border border-stone-200 leading-relaxed">
                {viewingEmail.fullBody}
              </div>
            </div>

            <div className="p-4 border-t border-stone-200 flex justify-end">
              <button
                onClick={() => setViewingEmail(null)}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
