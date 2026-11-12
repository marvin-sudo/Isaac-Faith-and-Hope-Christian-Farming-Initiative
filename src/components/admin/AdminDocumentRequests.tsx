import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  Mail, 
  ExternalLink, 
  Copy, 
  Check, 
  RefreshCw, 
  User, 
  Building2, 
  Calendar,
  ChevronRight,
  X,
  Send,
  Eye,
  RotateCcw
} from 'lucide-react';
import { 
  AdminDocRequest, 
  fetchAdminRequests, 
  updateAdminRequestStatus, 
  issueAdminAccessLink, 
  revokeAdminAccessLink, 
  sendAdminRejectionNotice 
} from '../../services/governanceApi';

interface AdminDocumentRequestsProps {
  adminKey?: string;
  initialDocumentFilter?: string;
}

export const AdminDocumentRequests: React.FC<AdminDocumentRequestsProps> = ({
  adminKey = '1234',
  initialDocumentFilter,
}) => {
  const [requests, setRequests] = useState<AdminDocRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [documentFilter, setDocumentFilter] = useState(initialDocumentFilter || 'All');

  // Review modal state
  const [activeRequest, setActiveRequest] = useState<AdminDocRequest | null>(null);
  const [internalNote, setInternalNote] = useState('');
  const [rejectionNote, setRejectionNote] = useState('');
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('Administrative compliance review');

  // Issued link modal state
  const [issuedLinkInfo, setIssuedLinkInfo] = useState<{
    secureDownloadLink: string;
    verificationCode: string;
    expiresAt: string;
  } | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminRequests(adminKey, {
        status: statusFilter !== 'All' ? statusFilter : undefined,
        documentId: documentFilter !== 'All' ? documentFilter : undefined,
        search: searchQuery.trim() || undefined,
      });
      setRequests(data);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [adminKey, statusFilter, documentFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadRequests();
  };

  const handleOpenReview = (reqItem: AdminDocRequest) => {
    setActiveRequest(reqItem);
    setInternalNote(reqItem.internalDecisionNote || '');
    setRejectionNote('');
    setShowRejectConfirm(false);
    setShowRevokeConfirm(false);
    setIssuedLinkInfo(null);
    setActionError(null);
  };

  // Status transition handlers
  const handleSetStatus = async (newStatus: AdminDocRequest['status']) => {
    if (!activeRequest) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await updateAdminRequestStatus(adminKey, activeRequest.id, newStatus, internalNote);
      setActiveRequest(updated);
      await loadRequests();
    } catch (err: any) {
      setActionError(err.message || 'Failed to update status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleIssueLink = async () => {
    if (!activeRequest) return;
    setActionLoading(true);
    setActionError(null);
    try {
      // First save decision note if present
      if (internalNote !== activeRequest.internalDecisionNote) {
        await updateAdminRequestStatus(adminKey, activeRequest.id, 'Approved', internalNote);
      }

      const res = await issueAdminAccessLink(adminKey, activeRequest.id);
      setIssuedLinkInfo({
        secureDownloadLink: res.secureDownloadLink,
        verificationCode: res.verificationCode,
        expiresAt: res.expiresAt,
      });

      // Refresh request
      const updatedList = await fetchAdminRequests(adminKey);
      setRequests(updatedList);
      const freshlyUpdated = updatedList.find((r) => r.id === activeRequest.id);
      if (freshlyUpdated) setActiveRequest(freshlyUpdated);
    } catch (err: any) {
      setActionError(err.message || 'Failed to issue link.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeLink = async () => {
    if (!activeRequest) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await revokeAdminAccessLink(adminKey, activeRequest.id, revokeReason);
      setShowRevokeConfirm(false);
      setIssuedLinkInfo(null);

      // Refresh
      const updatedList = await fetchAdminRequests(adminKey);
      setRequests(updatedList);
      const freshlyUpdated = updatedList.find((r) => r.id === activeRequest.id);
      if (freshlyUpdated) setActiveRequest(freshlyUpdated);
    } catch (err: any) {
      setActionError(err.message || 'Failed to revoke link.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!activeRequest) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await sendAdminRejectionNotice(adminKey, activeRequest.id, rejectionNote);
      setShowRejectConfirm(false);

      // Refresh
      const updatedList = await fetchAdminRequests(adminKey);
      setRequests(updatedList);
      const freshlyUpdated = updatedList.find((r) => r.id === activeRequest.id);
      if (freshlyUpdated) setActiveRequest(freshlyUpdated);
    } catch (err: any) {
      setActionError(err.message || 'Failed to reject request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!issuedLinkInfo?.secureDownloadLink) return;
    navigator.clipboard.writeText(issuedLinkInfo.secureDownloadLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Metrics
  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const underReviewCount = requests.filter((r) => r.status === 'Under Review').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved' || r.status === 'Link Issued').length;
  const rejectedCount = requests.filter((r) => r.status === 'Rejected').length;
  const revokedCount = requests.filter((r) => r.status === 'Revoked').length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <div className="text-xs uppercase font-mono tracking-wider text-emerald-800 font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-700" />
            <span>Controlled Access Governance</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1">
            Document Access Requests
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Review stakeholder identity, evaluate reason for review, approve access grants, and manage 24-hour cryptographic links.
          </p>
        </div>

        <button
          onClick={loadRequests}
          className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:text-stone-900 hover:bg-stone-50 transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Requests</span>
        </button>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <button
          onClick={() => setStatusFilter('All')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'All' ? 'bg-[#164E33] text-white border-[#164E33]' : 'bg-white border-stone-200 text-stone-900'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-80">All Inquiries</div>
          <div className="text-lg font-mono font-bold mt-0.5">{totalCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter('Pending')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'Pending' ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-50/70 border-amber-200/80 text-amber-900'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">Pending</div>
          <div className="text-lg font-mono font-bold mt-0.5">{pendingCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter('Under Review')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'Under Review' ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-50/70 border-blue-200/80 text-blue-900'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">Under Review</div>
          <div className="text-lg font-mono font-bold mt-0.5">{underReviewCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter('Link Issued')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'Link Issued' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">Links Active</div>
          <div className="text-lg font-mono font-bold mt-0.5">{approvedCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter('Rejected')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'Rejected' ? 'bg-stone-700 text-white border-stone-700' : 'bg-stone-50 border-stone-200 text-stone-700'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">Rejected</div>
          <div className="text-lg font-mono font-bold mt-0.5">{rejectedCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter('Revoked')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === 'Revoked' ? 'bg-red-700 text-white border-red-700' : 'bg-red-50/70 border-red-200/80 text-red-900'
          }`}
        >
          <div className="text-[10px] uppercase font-mono tracking-wider opacity-90">Revoked</div>
          <div className="text-lg font-mono font-bold mt-0.5">{revokedCount}</div>
        </button>
      </div>

      {/* Filter and Search */}
      <form onSubmit={handleSearchSubmit} className="bg-white p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reference #, requester name, email, organisation, document..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Link Issued">Link Issued</option>
            <option value="Rejected">Rejected</option>
            <option value="Revoked">Revoked</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#164E33] text-white font-semibold hover:bg-[#1b5e3e] transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Table of Requests */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-stone-500">Loading incoming access requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <FileText className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-xs font-semibold text-stone-700">No requests match current filter</p>
            <p className="text-[11px] text-stone-500">Try changing the status filter or search query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50/80 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Reference #</th>
                  <th className="py-3 px-3">Requester &amp; Org</th>
                  <th className="py-3 px-3">Document Requested</th>
                  <th className="py-3 px-3">Role / Intent</th>
                  <th className="py-3 px-3">Date Submitted</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded text-[11px]">
                        {r.referenceNumber}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-stone-900">{r.requesterName}</div>
                      <div className="text-[11px] text-stone-500 font-mono">{r.requesterEmail}</div>
                      {r.organization && (
                        <div className="text-[10px] text-stone-600 italic mt-0.5 flex items-center gap-1">
                          <Building2 className="w-2.5 h-2.5 text-stone-400" />
                          <span>{r.organization}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 max-w-[200px]">
                      <div className="font-medium text-stone-900 truncate">{r.documentTitle}</div>
                      <div className="text-[10px] text-stone-500 font-mono">v{r.documentVersion}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="text-stone-800 font-medium">{r.role}</div>
                      <div className="text-[11px] text-stone-500 line-clamp-1 italic mt-0.5">"{r.reason}"</div>
                    </td>

                    <td className="py-3.5 px-3 text-stone-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(r.submissionTimestamp).toLocaleDateString()} {new Date(r.submissionTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          r.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : r.status === 'Under Review'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : r.status === 'Approved' || r.status === 'Link Issued'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : r.status === 'Rejected'
                            ? 'bg-stone-100 text-stone-700 border border-stone-200'
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}
                      >
                        {r.status === 'Link Issued' ? 'Link Active (24h)' : r.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenReview(r)}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-[#164E33] hover:text-white text-stone-700 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Review</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Dossier Modal */}
      {activeRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-stone-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="bg-[#0B2E1D] text-white p-5 flex items-start justify-between shrink-0">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Request Review Dossier</span>
                </div>
                <h3 className="font-serif font-bold text-lg sm:text-xl text-white">
                  {activeRequest.referenceNumber}
                </h3>
                <p className="text-xs text-stone-300">
                  Requested: <span className="text-white font-medium">{activeRequest.documentTitle}</span>
                </p>
              </div>
              <button
                onClick={() => setActiveRequest(null)}
                className="text-stone-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Dossier Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {actionError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Status Header Badge Bar */}
              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
                <div className="flex items-center gap-2">
                  <span className="text-stone-500 font-medium">Current Status:</span>
                  <span className="font-bold text-stone-900 font-mono px-2.5 py-0.5 bg-white rounded-lg border border-stone-200">
                    {activeRequest.status}
                  </span>
                </div>
                <div className="text-[11px] text-stone-500 font-mono">
                  Submitted: {new Date(activeRequest.submissionTimestamp).toLocaleString()}
                </div>
              </div>

              {/* Requester Dossier Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <div className="space-y-1">
                  <div className="text-[10px] text-stone-400 uppercase font-mono">Requester Name</div>
                  <div className="font-bold text-stone-900 text-sm">{activeRequest.requesterName}</div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] text-stone-400 uppercase font-mono">Verified Email</div>
                  <div className="font-mono text-stone-800">{activeRequest.requesterEmail}</div>
                </div>

                <div className="space-y-1 pt-2 border-t border-stone-200/60">
                  <div className="text-[10px] text-stone-400 uppercase font-mono">Organisation / Institution</div>
                  <div className="text-stone-800 font-medium">{activeRequest.organization || 'Not provided (Individual Stakeholder)'}</div>
                </div>

                <div className="space-y-1 pt-2 border-t border-stone-200/60">
                  <div className="text-[10px] text-stone-400 uppercase font-mono">Role / Relationship</div>
                  <div className="text-stone-800 font-medium">{activeRequest.role}</div>
                </div>
              </div>

              {/* Reason For Request Container */}
              <div className="space-y-1.5">
                <label className="font-bold text-stone-800 uppercase tracking-wide text-[10px] font-mono">
                  Reason for Requesting Document Access
                </label>
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/70 text-stone-800 leading-relaxed text-xs">
                  {activeRequest.reason}
                </div>
              </div>

              {/* Internal Decision Notes */}
              <div className="space-y-1.5">
                <label className="font-bold text-stone-800 uppercase tracking-wide text-[10px] font-mono">
                  Internal Decision Notes &amp; Compliance Audit Record
                </label>
                <textarea
                  rows={2}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Record internal verification notes, board approval reference, or institutional vetting outcome..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white resize-none"
                />
              </div>

              {/* Active Issued Link Banner (if link is issued) */}
              {issuedLinkInfo && (
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-900 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>24-Hour Access Link Generated &amp; Dispatched</span>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-800">
                      Expires: {new Date(issuedLinkInfo.expiresAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-200 font-mono text-[11px] text-stone-700">
                    <span className="truncate flex-1">{issuedLinkInfo.secureDownloadLink}</span>
                    <button
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1"
                    >
                      {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>

                  <div className="text-[11px] text-emerald-800">
                    Requester verification code: <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">{issuedLinkInfo.verificationCode}</span> (Also delivered in approval email to {activeRequest.requesterEmail}).
                  </div>
                </div>
              )}

              {/* Reject Confirmation Box */}
              {showRejectConfirm && (
                <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-3">
                  <div className="flex items-center gap-2 text-red-900 font-bold">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>Send Polite Rejection Notice to {activeRequest.requesterEmail}</span>
                  </div>
                  <textarea
                    rows={2}
                    value={rejectionNote}
                    onChange={(e) => setRejectionNote(e.target.value)}
                    placeholder="Optional message included in the polite rejection email..."
                    className="w-full px-3 py-2 rounded-xl border border-red-200 focus:outline-none bg-white resize-none"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRejectConfirm(false)}
                      className="px-3 py-1.5 text-stone-600 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleRejectRequest}
                      className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors cursor-pointer"
                    >
                      {actionLoading ? 'Sending...' : 'Confirm & Send Rejection'}
                    </button>
                  </div>
                </div>
              )}

              {/* Revoke Confirmation Box */}
              {showRevokeConfirm && (
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-bold">
                    <Lock className="w-4 h-4 text-amber-700" />
                    <span>Immediate Access Revocation</span>
                  </div>
                  <input
                    type="text"
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="Reason for revocation..."
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 focus:outline-none bg-white"
                  />
                  <p className="text-[11px] text-amber-800">
                    Once revoked, all subsequent access attempts by the recipient using this link will immediately fail even if 24 hours have not elapsed.
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRevokeConfirm(false)}
                      className="px-3 py-1.5 text-stone-600 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleRevokeLink}
                      className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors cursor-pointer"
                    >
                      {actionLoading ? 'Revoking...' : 'Confirm Revoke Immediately'}
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons Toolbar */}
              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {activeRequest.status === 'Pending' && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleSetStatus('Under Review')}
                      className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold border border-blue-200 transition-colors cursor-pointer"
                    >
                      Mark Under Review
                    </button>
                  )}

                  {activeRequest.status !== 'Rejected' && (
                    <button
                      type="button"
                      onClick={() => setShowRejectConfirm(true)}
                      className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-red-50 hover:text-red-700 text-stone-700 font-semibold transition-colors cursor-pointer"
                    >
                      Reject Request
                    </button>
                  )}

                  {activeRequest.status === 'Link Issued' && (
                    <button
                      type="button"
                      onClick={() => setShowRevokeConfirm(true)}
                      className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-semibold border border-red-200 transition-colors cursor-pointer"
                    >
                      Revoke Active Link
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveRequest(null)}
                    className="px-4 py-2 text-stone-600 font-semibold"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleIssueLink}
                    className="px-5 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-yellow-300" />
                    <span>
                      {actionLoading
                        ? 'Processing...'
                        : activeRequest.status === 'Link Issued'
                        ? 'Re-issue New 24-Hour Link'
                        : 'Approve & Issue 24-Hour Link'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
