import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  Download, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Mail, 
  KeyRound, 
  FileText, 
  ExternalLink 
} from 'lucide-react';
import { 
  verifyAccessToken, 
  requestVerificationCode, 
  verifyAccessCode, 
  getDocumentDownloadUrl 
} from '../services/governanceApi';

interface DocumentAccessViewerModalProps {
  token: string | null;
  referenceNumber: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentAccessViewerModal: React.FC<DocumentAccessViewerModalProps> = ({
  token,
  referenceNumber,
  isOpen,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [docDetails, setDocDetails] = useState<{
    documentTitle?: string;
    category?: string;
    fileName?: string;
    version?: string;
    expiresAt?: string;
    maskedEmail?: string;
  } | null>(null);

  // Verification step state
  const [emailInput, setEmailInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [isIdentityVerified, setIsIdentityVerified] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');

  // Time remaining countdown
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !token) return;

    let isMounted = true;
    setLoading(true);
    setErrorMessage(null);
    setIsIdentityVerified(false);
    setCodeSent(false);

    verifyAccessToken(token)
      .then((data) => {
        if (!isMounted) return;
        if (data.valid) {
          setTokenValid(true);
          setDocDetails(data);
        } else {
          setTokenValid(false);
          setErrorMessage(data.message || 'Access token is invalid or has expired.');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setTokenValid(false);
        setErrorMessage(err.message || 'Could not verify access token.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, token]);

  // Expiration countdown
  useEffect(() => {
    if (!docDetails?.expiresAt) return;

    const updateTimer = () => {
      const now = Date.now();
      const expires = new Date(docDetails.expiresAt!).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeRemaining('Expired');
        setTokenValid(false);
        setErrorMessage('This document access link has expired (24-hour limit exceeded).');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeRemaining(`${hours}h ${minutes}m remaining`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [docDetails]);

  if (!isOpen) return null;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !emailInput.trim()) return;

    setSendingCode(true);
    setVerificationFeedback(null);
    try {
      const res = await requestVerificationCode(token, emailInput.trim());
      setCodeSent(true);
      setFeedbackType('success');
      setVerificationFeedback(res.message || 'Verification code sent to your email.');
    } catch (err: any) {
      setFeedbackType('error');
      setVerificationFeedback(err.message || 'Failed to dispatch verification code.');
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !emailInput.trim() || !codeInput.trim()) return;

    setVerifyingCode(true);
    setVerificationFeedback(null);
    try {
      await verifyAccessCode(token, emailInput.trim(), codeInput.trim());
      setIsIdentityVerified(true);
      setFeedbackType('success');
      setVerificationFeedback('Identity confirmed. Secure download link is unlocked.');
    } catch (err: any) {
      setFeedbackType('error');
      setVerificationFeedback(err.message || 'Invalid verification code. Please check your email.');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleDownload = () => {
    if (!token) return;
    const downloadUrl = getDocumentDownloadUrl(token, emailInput.trim());
    window.location.href = downloadUrl;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-white rounded-3xl max-w-lg w-full border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0B2E1D] text-white p-6 relative shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold border border-white/15">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Authorized Document Access</span>
              </div>
              <h2 className="text-xl font-serif font-bold text-white">
                Secure Stakeholder Access Portal
              </h2>
              {referenceNumber && (
                <div className="text-xs font-mono text-stone-300">
                  Request Ref: {referenceNumber}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-stone-500 font-medium">Verifying cryptographic token security...</p>
            </div>
          ) : !tokenValid ? (
            /* Invalid or Expired View */
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 mx-auto flex items-center justify-center border-2 border-red-200">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-serif font-bold text-stone-900">
                  Access Denied
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 max-w-sm mx-auto leading-relaxed">
                  {errorMessage || 'This access link is invalid, expired, or has been revoked by an administrator.'}
                </p>
              </div>
              <div className="text-[11px] text-stone-500 bg-stone-50 p-3 rounded-xl max-w-sm mx-auto border border-stone-200">
                IFHCFI document access tokens are valid for strictly 24 hours following administrator approval. If you require renewed access, please submit a new access request on the About Us page.
              </div>
              <button
                onClick={onClose}
                className="px-6 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Return to Website
              </button>
            </div>
          ) : (
            /* Valid Token View */
            <div className="space-y-5">
              {/* Document Overview */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full text-[10px]">
                    {docDetails?.category}
                  </span>
                  <div className="flex items-center gap-1 text-amber-700 font-mono text-[11px] font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{timeRemaining}</span>
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-base">
                  {docDetails?.documentTitle}
                </h3>
                <div className="text-stone-500 text-xs">
                  Version: <span className="font-semibold text-stone-700">{docDetails?.version}</span> · File: <span className="font-mono text-stone-700">{docDetails?.fileName}</span>
                </div>
              </div>

              {/* Step 1 & 2: Requester Identity Verification Flow */}
              {!isIdentityVerified ? (
                <div className="space-y-4 bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                      <Lock className="w-4 h-4 text-emerald-700" />
                      <span>Requester Identity Verification Required</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      To prevent unauthorized link forwarding, enter your approved email address ({docDetails?.maskedEmail}) to receive a 6-digit one-time authorization code.
                    </p>
                  </div>

                  {verificationFeedback && (
                    <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${feedbackType === 'success' ? 'bg-emerald-100/80 text-emerald-900' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                      {feedbackType === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                      <span>{verificationFeedback}</span>
                    </div>
                  )}

                  {!codeSent ? (
                    <form onSubmit={handleRequestCode} className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-stone-400" />
                          <span>Enter Approved Email Address</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="e.g. your-email@example.org"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={sendingCode}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#164E33] hover:bg-[#1b5e3e] text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        {sendingCode ? 'Dispatching code...' : 'Send 6-Digit Verification Code'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyCode} className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-stone-400" />
                          <span>Enter 6-Digit Code sent to {emailInput}</span>
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={codeInput}
                          onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="e.g. 849201"
                          className="w-full text-center text-lg tracking-widest font-mono font-bold px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCodeSent(false)}
                          className="px-3 py-2 text-xs font-medium text-stone-500 hover:text-stone-700"
                        >
                          Change Email
                        </button>
                        <button
                          type="submit"
                          disabled={verifyingCode || codeInput.length < 6}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#164E33] hover:bg-[#1b5e3e] text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {verifyingCode ? 'Validating code...' : 'Authorize Download'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                /* Step 3: Verified Download Card */
                <div className="space-y-4 bg-emerald-50/70 rounded-2xl p-5 border border-emerald-200 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-serif font-bold text-stone-900 text-sm">
                      Identity Verified &amp; Authorized
                    </h4>
                    <p className="text-xs text-stone-600">
                      Approved Recipient: <span className="font-semibold text-stone-900">{emailInput}</span>
                    </p>
                  </div>

                  <div className="text-[11px] text-amber-900 bg-amber-50 p-3 rounded-xl border border-amber-200 text-left space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                      <span>Controlled Document Notice</span>
                    </div>
                    <p className="text-amber-800 leading-relaxed">
                      This file is licensed exclusively for your individual institutional review. It is non-transferable and may not be distributed or reproduced. Access expires automatically in {timeRemaining}.
                    </p>
                  </div>

                  <button
                    onClick={handleDownload}
                    className="w-full py-3 px-6 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold text-xs tracking-wide transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Official Document ({docDetails?.fileName})</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
