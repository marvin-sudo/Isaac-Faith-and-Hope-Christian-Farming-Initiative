import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Archive, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Eye, 
  RefreshCw, 
  Calendar, 
  Tag, 
  Layers, 
  X, 
  RotateCcw,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { 
  AdminGovernanceDoc, 
  fetchAdminDocuments, 
  createAdminDocument, 
  updateAdminDocument, 
  replaceAdminDocumentFile, 
  deleteAdminDocument 
} from '../../services/governanceApi';

interface AdminGovernanceDocumentsProps {
  adminKey?: string;
  onViewRequestsForDoc?: (docId: string) => void;
}

export const AdminGovernanceDocuments: React.FC<AdminGovernanceDocumentsProps> = ({
  adminKey = '1234',
  onViewRequestsForDoc,
}) => {
  const [documents, setDocuments] = useState<AdminGovernanceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<AdminGovernanceDoc | null>(null);
  const [replacingDoc, setReplacingDoc] = useState<AdminGovernanceDoc | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<AdminGovernanceDoc | null>(null);

  // Form states for Add/Edit
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<string>('Constitution');
  const [formStatus, setFormStatus] = useState<AdminGovernanceDoc['status']>('Published');
  const [formAccessPolicy, setFormAccessPolicy] = useState('Request and approval required');
  const [formInternalNotes, setFormInternalNotes] = useState('');
  const [formReviewDate, setFormReviewDate] = useState('');
  const [formRefNumber, setFormRefNumber] = useState('');
  const [formFileName, setFormFileName] = useState('');
  const [formFileBase64, setFormFileBase64] = useState('');
  const [formVersionNotes, setFormVersionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDocuments(adminKey);
      setDocuments(data);
    } catch (err) {
      console.error('Failed to load admin documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [adminKey]);

  // Handle file select and convert to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setFormError('File size exceeds 20MB limit.');
      return;
    }

    setFormFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setFormFileBase64(reader.result as string);
      setFormError(null);
    };
    reader.onerror = () => {
      setFormError('Error reading uploaded file.');
    };
    reader.readAsDataURL(file);
  };

  const handleOpenAddModal = () => {
    setFormTitle('');
    setFormDescription('');
    setFormCategory('Constitution');
    setFormStatus('Published');
    setFormAccessPolicy('Request and approval required');
    setFormInternalNotes('');
    setFormReviewDate(new Date().toISOString().split('T')[0]);
    setFormRefNumber(`IFH-GOV-${Math.floor(100 + Math.random() * 900)}`);
    setFormFileName('');
    setFormFileBase64('');
    setFormError(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (doc: AdminGovernanceDoc) => {
    setEditingDoc(doc);
    setFormTitle(doc.title);
    setFormDescription(doc.description);
    setFormCategory(doc.category);
    setFormStatus(doc.status);
    setFormAccessPolicy(doc.accessPolicy);
    setFormInternalNotes(doc.internalNotes || '');
    setFormReviewDate(doc.reviewDate || '');
    setFormRefNumber(doc.referenceNumber || '');
    setFormError(null);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim() || !formFileName || !formFileBase64) {
      setFormError('Title, description, category, and document file are required.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await createAdminDocument(adminKey, {
        title: formTitle,
        description: formDescription,
        category: formCategory,
        status: formStatus,
        accessPolicy: formAccessPolicy,
        internalNotes: formInternalNotes,
        reviewDate: formReviewDate || undefined,
        referenceNumber: formRefNumber || undefined,
        fileName: formFileName,
        mimeType: 'application/pdf',
        fileBase64: formFileBase64,
      });

      setShowAddModal(false);
      await loadDocuments();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create document.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await updateAdminDocument(adminKey, editingDoc.id, {
        title: formTitle,
        description: formDescription,
        category: formCategory,
        status: formStatus,
        accessPolicy: formAccessPolicy,
        internalNotes: formInternalNotes,
        reviewDate: formReviewDate || undefined,
        referenceNumber: formRefNumber || undefined,
      });

      setEditingDoc(null);
      await loadDocuments();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update document.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveReplaceFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacingDoc || !formFileName || !formFileBase64) {
      setFormError('Please choose a replacement file.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await replaceAdminDocumentFile(adminKey, replacingDoc.id, {
        fileName: formFileName,
        mimeType: 'application/pdf',
        fileBase64: formFileBase64,
        versionNotes: formVersionNotes,
      });

      setReplacingDoc(null);
      await loadDocuments();
    } catch (err: any) {
      setFormError(err.message || 'Failed to replace file.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDoc) return;
    setSubmitting(true);
    try {
      await deleteAdminDocument(adminKey, deletingDoc.id);
      setDeletingDoc(null);
      await loadDocuments();
    } catch (err: any) {
      alert(err.message || 'Failed to delete document.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (doc: AdminGovernanceDoc, nextStatus: AdminGovernanceDoc['status']) => {
    try {
      await updateAdminDocument(adminKey, doc.id, { status: nextStatus });
      await loadDocuments();
    } catch (err: any) {
      alert(err.message || 'Failed to update publication status.');
    }
  };

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = categoryFilter === 'All' || doc.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.referenceNumber && doc.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const totalPublished = documents.filter((d) => d.status === 'Published').length;
  const totalDraft = documents.filter((d) => d.status === 'Draft').length;
  const totalArchived = documents.filter((d) => d.status === 'Archived').length;
  const totalRequestsAll = documents.reduce((sum, d) => sum + (d.totalRequests || 0), 0);
  const totalPendingAll = documents.reduce((sum, d) => sum + (d.pendingRequests || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner and Summary Metric Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <div className="text-xs uppercase font-mono tracking-wider text-emerald-800 font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Governance &amp; Statutory Archives</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1">
            Governance Documents Manager
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Upload, version, publish, and control stakeholder access policies for official organizational records.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 rounded-xl bg-[#164E33] hover:bg-[#1b5e3e] text-white text-xs font-semibold tracking-wide transition-all shadow-xs flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Governance Document</span>
        </button>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-stone-200">
          <div className="text-[11px] text-stone-500 font-medium">Total Documents</div>
          <div className="text-xl font-mono font-bold text-stone-900 mt-0.5">{documents.length}</div>
        </div>
        <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100">
          <div className="text-[11px] text-emerald-800 font-medium">Published Publicly</div>
          <div className="text-xl font-mono font-bold text-emerald-900 mt-0.5">{totalPublished}</div>
        </div>
        <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-100">
          <div className="text-[11px] text-amber-800 font-medium">Draft / Review</div>
          <div className="text-xl font-mono font-bold text-amber-900 mt-0.5">{totalDraft}</div>
        </div>
        <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100">
          <div className="text-[11px] text-blue-800 font-medium">Access Requests</div>
          <div className="text-xl font-mono font-bold text-blue-900 mt-0.5">{totalRequestsAll}</div>
        </div>
        <div className="bg-red-50/60 p-4 rounded-xl border border-red-100 col-span-2 sm:col-span-1">
          <div className="text-[11px] text-red-800 font-medium">Pending Review</div>
          <div className="text-xl font-mono font-bold text-red-900 mt-0.5">{totalPendingAll}</div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, reference number..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
          >
            <option value="All">All Categories</option>
            <option value="Constitution">Constitution</option>
            <option value="Registration">Registration</option>
            <option value="Annual Report">Annual Report</option>
            <option value="Policy">Policy</option>
            <option value="Financial Report">Financial Report</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Unpublished">Unpublished</option>
            <option value="Archived">Archived</option>
          </select>

          <button
            onClick={loadDocuments}
            className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
        {loading ? (
          <div className="py-12 text-center space-y-2">
            <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-stone-500">Loading documents from repository...</p>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <FileText className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-xs font-semibold text-stone-700">No documents found</p>
            <p className="text-[11px] text-stone-500">Try adjusting your filters or upload a new document.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50/80 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Document Details</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Version &amp; File</th>
                  <th className="py-3 px-3">Publication Status</th>
                  <th className="py-3 px-3">Stakeholder Requests</th>
                  <th className="py-3 px-3">Review Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-stone-900 line-clamp-1">{doc.title}</div>
                      <div className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">{doc.description}</div>
                      {doc.internalNotes && (
                        <div className="text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded mt-1 inline-block">
                          Note: {doc.internalNotes}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 font-medium">
                        {doc.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-mono font-bold text-stone-800">v{doc.version}</div>
                      <div className="text-[10px] text-stone-500 font-mono truncate max-w-[120px]">{doc.fileName}</div>
                      <div className="text-[10px] text-stone-400 font-mono">
                        {Math.round((doc.fileSize || 0) / 1024)} KB
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          doc.status === 'Published'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : doc.status === 'Draft'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : doc.status === 'Archived'
                            ? 'bg-stone-100 text-stone-600 border border-stone-200'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <button
                        onClick={() => onViewRequestsForDoc?.(doc.id)}
                        className="text-left group cursor-pointer"
                        title="View requests for this document"
                      >
                        <div className="font-mono font-bold text-stone-800 group-hover:text-emerald-700">
                          {doc.totalRequests || 0} Total
                        </div>
                        {(doc.pendingRequests || 0) > 0 ? (
                          <div className="text-[10px] font-bold text-red-600">
                            {doc.pendingRequests} Pending Review
                          </div>
                        ) : (
                          <div className="text-[10px] text-stone-400">0 pending</div>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-3 text-stone-600 font-mono text-[11px]">
                      {doc.reviewDate || 'N/A'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Edit metadata */}
                        <button
                          onClick={() => handleOpenEditModal(doc)}
                          className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                          title="Edit Document Metadata"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Replace File */}
                        <button
                          onClick={() => {
                            setReplacingDoc(doc);
                            setFormFileName('');
                            setFormFileBase64('');
                            setFormVersionNotes('');
                            setFormError(null);
                          }}
                          className="p-1.5 rounded-lg text-stone-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Replace File / Increment Version"
                        >
                          <Upload className="w-3.5 h-3.5" />
                        </button>

                        {/* Toggle Published / Unpublished / Archive */}
                        {doc.status === 'Published' ? (
                          <button
                            onClick={() => handleToggleStatus(doc, 'Unpublished')}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Unpublish (Hide from public)"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(doc, 'Published')}
                            className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Publish to public About page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Archive / Restore */}
                        {doc.status !== 'Archived' ? (
                          <button
                            onClick={() => handleToggleStatus(doc, 'Archived')}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                            title="Archive Document"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(doc, 'Draft')}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Restore to Draft"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Delete */}
                        <button
                          onClick={() => setDeletingDoc(doc)}
                          className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add Governance Document */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-stone-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#0B2E1D] text-white p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-yellow-300" />
                <h3 className="font-serif font-bold text-lg">Upload New Governance Document</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="p-6 overflow-y-auto space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Document Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. IFHCFI Environmental Stewardship & Carbon Policy"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Short Description *</label>
                <textarea
                  required
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Summary of document purpose and constitutional mandate..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Constitution">Constitution</option>
                    <option value="Registration">Registration</option>
                    <option value="Annual Report">Annual Report</option>
                    <option value="Policy">Policy</option>
                    <option value="Financial Report">Financial Report</option>
                    <option value="Governance">Governance</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Publication Status *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AdminGovernanceDoc['status'])}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Published">Published (Public on About page)</option>
                    <option value="Draft">Draft (Internal review only)</option>
                    <option value="Unpublished">Unpublished (Hidden from public)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Review Date</label>
                  <input
                    type="date"
                    value={formReviewDate}
                    onChange={(e) => setFormReviewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Reference Number</label>
                  <input
                    type="text"
                    value={formRefNumber}
                    onChange={(e) => setFormRefNumber(e.target.value)}
                    placeholder="e.g. IFH-GOV-006"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Upload PDF Document File *</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
                <p className="text-[10px] text-stone-500">
                  Private storage enforced: file is never exposed publicly. Access is granted only via server-signed 24-hour tokens.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Internal Administrative Notes</label>
                <input
                  type="text"
                  value={formInternalNotes}
                  onChange={(e) => setFormInternalNotes(e.target.value)}
                  placeholder="Optional internal notes visible only to administrators..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-stone-600 hover:text-stone-900 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Uploading...' : 'Save & Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Document Metadata */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-stone-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#0B2E1D] text-white p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-emerald-300" />
                <h3 className="font-serif font-bold text-lg">Edit Document Metadata</h3>
              </div>
              <button onClick={() => setEditingDoc(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 overflow-y-auto space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Document Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Description</label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  >
                    <option value="Constitution">Constitution</option>
                    <option value="Registration">Registration</option>
                    <option value="Annual Report">Annual Report</option>
                    <option value="Policy">Policy</option>
                    <option value="Financial Report">Financial Report</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Publication Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AdminGovernanceDoc['status'])}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Unpublished">Unpublished</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Review Date</label>
                  <input
                    type="date"
                    value={formReviewDate}
                    onChange={(e) => setFormReviewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">Reference Number</label>
                  <input
                    type="text"
                    value={formRefNumber}
                    onChange={(e) => setFormRefNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Internal Administrative Notes</label>
                <input
                  type="text"
                  value={formInternalNotes}
                  onChange={(e) => setFormInternalNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
                  className="px-4 py-2 text-stone-600 hover:text-stone-900 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Save Metadata'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Replace File */}
      {replacingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-stone-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B2E1D] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-300" />
                <h3 className="font-serif font-bold text-base">Replace Document File</h3>
              </div>
              <button onClick={() => setReplacingDoc(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReplaceFile} className="p-6 space-y-4 text-xs">
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 space-y-1">
                <div className="font-bold text-stone-900">{replacingDoc.title}</div>
                <div className="text-stone-500">Current version: <span className="font-mono font-bold text-stone-800">v{replacingDoc.version}</span></div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Choose New PDF File *</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">Version Changelog / Notes</label>
                <textarea
                  rows={2}
                  value={formVersionNotes}
                  onChange={(e) => setFormVersionNotes(e.target.value)}
                  placeholder="e.g. Updated board resolution page with new trustee signatures..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none resize-none"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl text-amber-800 text-[11px] leading-relaxed border border-amber-200/60">
                Replacing the file will automatically increment the version to v{parseFloat(replacingDoc.version) + 0.1 || '2.0'}. Prior access links cannot download the obsolete file.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReplacingDoc(null)}
                  className="px-4 py-2 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formFileBase64}
                  className="px-5 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Replacing...' : 'Upload & Increment Version'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deletingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 border border-stone-200 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-stone-900 text-base">Permanently Delete Document?</h3>
              <p className="text-xs text-stone-600">
                Are you sure you want to delete <span className="font-bold text-stone-900">"{deletingDoc.title}"</span>? This will remove the file from private storage.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingDoc(null)}
                className="px-4 py-2 rounded-xl text-stone-600 text-xs font-semibold hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
