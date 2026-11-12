import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ChevronRight, 
  FileText, 
  Search, 
  Tag, 
  Calendar, 
  Lock, 
  ArrowRight, 
  Info, 
  X, 
  CheckCircle2, 
  FileCheck2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { PublicGovernanceDoc, fetchPublicGovernanceDocuments } from '../services/governanceApi';
import { DocumentAccessRequestModal } from '../components/DocumentAccessRequestModal';
import heroFarmingImg from '../assets/images/hero_ugandan_farming_1790193085963.jpg';

interface GovernanceDocumentsPageProps {
  onNavigate: (page: string) => void;
  onOpenDocModal?: () => void;
}

export const GovernanceDocumentsPage: React.FC<GovernanceDocumentsPageProps> = ({
  onNavigate,
}) => {
  const [documents, setDocuments] = useState<PublicGovernanceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected document for Details Modal
  const [detailsDoc, setDetailsDoc] = useState<PublicGovernanceDoc | null>(null);

  // Selected document for Request Access Modal
  const [requestDoc, setRequestDoc] = useState<PublicGovernanceDoc | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublicGovernanceDocuments();
      setDocuments(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load published documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const categories = [
    'All',
    'Constitution',
    'Registration',
    'Annual Report',
    'Policy',
    'Financial Report',
    'Governance',
    'Other',
  ];

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.referenceNumber && doc.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleOpenRequest = (doc: PublicGovernanceDoc) => {
    setRequestDoc(doc);
    setIsRequestModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5]">
      {/* Hero Header Section */}
      <section className="relative w-full overflow-hidden text-white bg-[#0e3523] py-8 sm:py-10 lg:py-12 border-b border-emerald-950">
        {/* Background Image & Scrim */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroFarmingImg} 
            alt="IFHCFI governance, statutory compliance and community stewardship in Uganda" 
            className="w-full h-full object-cover object-center filter brightness-[0.6] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e3523]/95 via-[#0e3523]/85 to-[#0e3523]/70" />
          <div className="absolute inset-0 bg-[#0e3523]/30 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Breadcrumb Trail */}
          <div className="flex items-center gap-2 text-xs text-stone-300 font-medium flex-wrap">
            <button 
              onClick={() => onNavigate('home')} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <button 
              onClick={() => onNavigate('about')} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              About Us
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-white font-semibold">Governance &amp; Legal Documents</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-stone-100 text-xs font-semibold backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-yellow-300" />
              <span>Official Institutional Repository · Statutory Compliance</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight">
              Governance &amp; Legal Documents
            </h1>
            <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
              IFHCFI is committed to responsible governance, transparency, and accountability. Explore our published organisational, legal, and operational documents below. Where access is restricted, interested donors, partners, institutions, and other authorised stakeholders may submit a formal request for review.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        {/* Transparency Banner Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase font-mono tracking-wider text-emerald-800">
              <FileCheck2 className="w-4 h-4 text-emerald-700" />
              <span>Controlled Stakeholder Access Protocol</span>
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-stone-900">
              Transparent Governance Under Ugandan Law
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              Our statutory constitution, registration credentials, and financial policies are governed under the Non-Governmental Organisations Act 2016 (Permit No. MIA/NGO/2026/0411). To safeguard institutional and community integrity, private document downloads require identity verification and administrative approval.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3.5 text-center sm:text-left">
              <div className="text-[10px] uppercase font-mono text-stone-500 font-semibold">Active Repository</div>
              <div className="text-xl font-mono font-bold text-[#164E33]">{documents.length} Published</div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 text-xs">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#164E33] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative sm:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, description, reference #..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
            />
          </div>
        </div>

        {/* Documents Listing Grid */}
        {loading ? (
          <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-stone-200">
            <div className="w-9 h-9 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-stone-500 font-medium">Loading published governance documents...</p>
          </div>
        ) : error ? (
          <div className="py-12 text-center space-y-3 bg-red-50/50 rounded-3xl border border-red-200 p-6">
            <FileText className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm font-semibold text-red-800">{error}</p>
            <button
              onClick={loadDocuments}
              className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Loading</span>
            </button>
          </div>
        ) : documents.length === 0 ? (
          /* Empty state when no documents are published */
          <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-dashed border-stone-300 p-8">
            <FileText className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="text-base font-serif font-bold text-stone-800">
              No Published Documents
            </h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
              Governance and legal documents will be available here as they are published.
            </p>
          </div>
        ) : filteredDocs.length === 0 ? (
          /* Empty state for search filter mismatch */
          <div className="py-12 text-center space-y-2 bg-white rounded-3xl border border-stone-200 p-8">
            <FileText className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-xs font-semibold text-stone-700">No documents match your filter criteria</p>
            <p className="text-[11px] text-stone-500">Try selecting a different category or clearing search terms.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-2 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3.5">
                  {/* Category & Controlled Access Status Header */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">
                      <Tag className="w-3 h-3 text-emerald-600" />
                      <span>{doc.category}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                      <Lock className="w-2.5 h-2.5 text-amber-600" />
                      <span>Controlled Access · Request Required</span>
                    </span>
                  </div>

                  {/* Document Title - clickable to view details */}
                  <h3 
                    onClick={() => setDetailsDoc(doc)}
                    className="font-serif font-bold text-base sm:text-lg text-stone-900 group-hover:text-emerald-800 transition-colors leading-snug cursor-pointer"
                  >
                    {doc.title}
                  </h3>

                  {/* Short Description */}
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                    {doc.description}
                  </p>
                </div>

                {/* Metadata & Actions */}
                <div className="pt-4 mt-4 border-t border-stone-100 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
                    {doc.referenceNumber ? (
                      <span className="font-mono text-[11px] text-stone-700 bg-stone-100 px-2 py-0.5 rounded font-semibold">
                        Ref: {doc.referenceNumber}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-stone-400">Version {doc.version}</span>
                    )}

                    {doc.reviewDate ? (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-stone-400" />
                        <span>Updated: {doc.reviewDate}</span>
                      </span>
                    ) : (
                      <span>v{doc.version}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {/* View Details Button */}
                    <button
                      onClick={() => setDetailsDoc(doc)}
                      className="py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Info className="w-3.5 h-3.5 text-stone-500" />
                      <span>View Details</span>
                    </button>

                    {/* Request Access Button */}
                    <button
                      onClick={() => handleOpenRequest(doc)}
                      className="py-2.5 px-3 rounded-xl bg-[#164E33] hover:bg-[#1b5e3e] text-white text-xs font-semibold tracking-wide transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3 h-3 text-yellow-300" />
                      <span>Request Access</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Security & Access Information Footer Card */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-800 uppercase font-mono tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Document Access Policy &amp; Security Standards</span>
          </div>
          <p className="text-xs text-stone-600 leading-relaxed">
            All document access requests are evaluated by the IFHCFI Board of Trustees and Executive Leadership. Approved stakeholders receive a personal, cryptographically signed 24-hour access link requiring email identity confirmation. Documents may not be republished or transferred. For general inquiries, email <span className="font-semibold text-stone-900">info@ifhcfi.org</span>.
          </p>
        </div>
      </div>

      {/* Document Details Modal */}
      {detailsDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#0B2E1D] text-white p-6 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold">
                  <Tag className="w-3 h-3" />
                  <span>{detailsDoc.category}</span>
                </span>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
                  {detailsDoc.title}
                </h3>
              </div>
              <button
                onClick={() => setDetailsDoc(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Details Content */}
            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase text-stone-400 font-semibold">
                  Document Overview
                </div>
                <p className="text-stone-700 text-sm leading-relaxed">
                  {detailsDoc.description}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <div className="space-y-0.5">
                  <div className="text-[10px] uppercase font-mono text-stone-400">Category</div>
                  <div className="font-semibold text-stone-800">{detailsDoc.category}</div>
                </div>

                <div className="space-y-0.5">
                  <div className="text-[10px] uppercase font-mono text-stone-400">Reference Number</div>
                  <div className="font-mono font-bold text-stone-900">
                    {detailsDoc.referenceNumber || 'Approved for Public Review'}
                  </div>
                </div>

                <div className="space-y-0.5 pt-2 border-t border-stone-200/60">
                  <div className="text-[10px] uppercase font-mono text-stone-400">Version</div>
                  <div className="font-mono text-stone-800">v{detailsDoc.version}</div>
                </div>

                <div className="space-y-0.5 pt-2 border-t border-stone-200/60">
                  <div className="text-[10px] uppercase font-mono text-stone-400">Review Date</div>
                  <div className="font-mono text-stone-800">{detailsDoc.reviewDate || 'Official Signed Record'}</div>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200/60 space-y-1">
                <div className="font-semibold text-amber-900 flex items-center gap-1.5 text-xs">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span>Access Policy: Controlled Stakeholder Review</span>
                </div>
                <p className="text-amber-800 text-[11px] leading-relaxed">
                  Confidential pages and full electronic archives are delivered securely following institutional verification. Submission of an access request is required prior to document issuance.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
                <button
                  onClick={() => setDetailsDoc(null)}
                  className="px-4 py-2 text-stone-600 hover:text-stone-900 font-semibold"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const doc = detailsDoc;
                    setDetailsDoc(null);
                    handleOpenRequest(doc);
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#164E33] hover:bg-[#1b5e3e] text-white font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Request Access</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Access Request Modal */}
      <DocumentAccessRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        document={requestDoc}
      />
    </div>
  );
};
