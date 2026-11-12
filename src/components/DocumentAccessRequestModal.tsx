import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Building2, 
  Mail, 
  User, 
  Briefcase, 
  Lock 
} from 'lucide-react';
import { PublicGovernanceDoc, submitDocumentAccessRequest } from '../services/governanceApi';

interface DocumentAccessRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: PublicGovernanceDoc | null;
}

export const DocumentAccessRequestModal: React.FC<DocumentAccessRequestModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('Prospective Donor / Funder');
  const [reason, setReason] = useState('');
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !document) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!role.trim()) {
      setError('Please specify your role or relationship to IFHCFI.');
      return;
    }
    if (reason.trim().length < 15) {
      setError('Please provide a thorough justification for access (minimum 15 characters).');
      return;
    }
    if (!agreedToPrivacy) {
      setError('You must confirm and agree to the IFHCFI Privacy Notice.');
      return;
    }

    setLoading(true);
    try {
      const res = await submitDocumentAccessRequest({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        organization: organization.trim() || undefined,
        role: role.trim(),
        reason: reason.trim(),
        agreedToPrivacy: true,
        documentId: document.id,
      });

      setSubmittedRef(res.referenceNumber);
    } catch (err: any) {
      setError(err.message || 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRef = () => {
    if (!submittedRef) return;
    navigator.clipboard.writeText(submittedRef);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetAndClose = () => {
    setFullName('');
    setEmail('');
    setOrganization('');
    setRole('Prospective Donor / Funder');
    setReason('');
    setAgreedToPrivacy(false);
    setSubmittedRef(null);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div 
        className="bg-white rounded-3xl max-w-xl w-full border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0B2E1D] text-white p-6 relative shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-yellow-300 text-xs font-semibold border border-white/15">
                <Lock className="w-3 h-3" />
                <span>Controlled Access Protocol</span>
              </div>
              <h2 id="request-modal-title" className="text-xl sm:text-2xl font-serif font-bold text-white">
                Request Document Access
              </h2>
              <p className="text-stone-300 text-xs sm:text-sm line-clamp-1">
                {document.title}
              </p>
            </div>
            <button
              onClick={handleResetAndClose}
              className="p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-6">
          {submittedRef ? (
            /* Success confirmation view */
            <div className="space-y-6 py-4 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center border-2 border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-serif font-bold text-stone-900">
                  Request Submitted Successfully
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  Your document access request has been submitted successfully. Our administration team will review your request and contact you at the email address provided. Submission does not guarantee approval.
                </p>
              </div>

              {/* Unique Reference Number Badge */}
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 max-w-sm mx-auto space-y-1.5 text-left">
                <div className="text-[11px] uppercase font-mono tracking-wider text-stone-500 font-semibold">
                  Unique Request Reference
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-base font-bold text-[#164E33]">
                    {submittedRef}
                  </span>
                  <button
                    onClick={handleCopyRef}
                    className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-stone-500 max-w-md mx-auto bg-amber-50/80 border border-amber-200/60 p-3 rounded-xl text-left space-y-1">
                <div className="font-semibold text-amber-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                  <span>Administrative Review in Progress</span>
                </div>
                <p className="text-amber-800 leading-relaxed">
                  An institutional review notification has been dispatched to the IFHCFI Secretariat. If approved, you will receive an individualised 24-hour access link at <span className="font-semibold">{email}</span>.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto px-8 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold text-xs tracking-wide transition-all shadow-sm cursor-pointer"
                >
                  Done &amp; Return to Documents
                </button>
              </div>
            </div>
          ) : (
            /* Request Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Selected Document Summary Card */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-800 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="text-xs space-y-0.5">
                  <div className="text-stone-500 font-medium uppercase font-mono tracking-wider text-[10px]">
                    Document Selected
                  </div>
                  <div className="font-bold text-stone-900 text-sm">
                    {document.title}
                  </div>
                  <div className="text-stone-500 text-[11px]">
                    Category: <span className="font-semibold text-stone-700">{document.category}</span> · Version {document.version}
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-stone-400" />
                  <span>Full Name <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-stone-400" />
                  <span>Email Address <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. s.jenkins@example.org"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                />
                <p className="text-[11px] text-stone-500">
                  Approved 24-hour access credentials will be delivered exclusively to this address.
                </p>
              </div>

              {/* Organisation / Institution */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-stone-400" />
                  <span>Organisation / Institution <span className="text-stone-400 font-normal">(Optional)</span></span>
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. Christian Agricultural Development Trust / Makerere University"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                />
              </div>

              {/* Role / Relationship */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-stone-400" />
                  <span>Role / Relationship to IFHCFI <span className="text-red-500">*</span></span>
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                >
                  <option value="Prospective Donor / Funder">Prospective Donor / Philanthropic Funder</option>
                  <option value="Active Financial Supporter">Active Financial Supporter / Partner</option>
                  <option value="Church or Faith Partner">Church / Ministry / Mission Partner</option>
                  <option value="Government / Regulatory Agency">Government Agency / NGO Bureau Official</option>
                  <option value="Academic or Research Institution">Academic Researcher / Evaluator</option>
                  <option value="Legal or Audit Professional">Legal Counsel / Auditor / Compliance</option>
                  <option value="Community Member / Beneficiary">Community Beneficiary / Volunteer</option>
                  <option value="Other Stakeholder">Other Stakeholder</option>
                </select>
              </div>

              {/* Reason for Request */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  Reason for Requesting Document <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you are requesting access (e.g. grant due diligence, institutional evaluation, academic research, governance review)..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white resize-none"
                />
                <div className="flex justify-between text-[11px] text-stone-500">
                  <span>Minimum 15 characters required</span>
                  <span className={reason.length < 15 ? 'text-amber-600' : 'text-emerald-700 font-medium'}>
                    {reason.length} chars
                  </span>
                </div>
              </div>

              {/* Privacy Notice Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    required
                    checked={agreedToPrivacy}
                    onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-emerald-700 rounded border-stone-300 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-[11px] text-stone-600 leading-snug">
                    I confirm that I have read and agree to the IFHCFI Privacy Notice. I understand that submitted information is collected solely to evaluate this access request, and that access links are strictly personal and non-transferable.
                  </span>
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 text-xs font-semibold text-white bg-[#164E33] hover:bg-[#1b5e3e] rounded-full transition-all shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  {loading ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Submit Access Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
