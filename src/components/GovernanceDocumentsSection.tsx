import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Lock, 
  Calendar, 
  Tag, 
  ArrowRight, 
  Search, 
  Filter, 
  CheckCircle2,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import { PublicGovernanceDoc, fetchPublicGovernanceDocuments } from '../services/governanceApi';
import { DocumentAccessRequestModal } from './DocumentAccessRequestModal';

export const GovernanceDocumentsSection: React.FC = () => {
  const [documents, setDocuments] = useState<PublicGovernanceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected document for request modal
  const [selectedDoc, setSelectedDoc] = useState<PublicGovernanceDoc | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetchPublicGovernanceDocuments()
      .then((docs) => {
        if (isMounted) {
          setDocuments(docs);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load governance documents:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = [
    'All',
    'Constitution',
    'Registration',
    'Annual Report',
    'Policy',
    'Financial Report',
  ];

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenRequest = (doc: PublicGovernanceDoc) => {
    setSelectedDoc(doc);
    setIsModalOpen(true);
  };

  return (
    <section className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm space-y-8">
      {/* Header and Intro Copy */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Statutory Transparency &amp; Public Accountability</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
          Governance &amp; Legal Documents
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
          IFHCFI is committed to responsible governance, transparency, and accountability. Explore our organisational and governance documents below. Where access is restricted, interested donors, partners, institutions, and other authorised stakeholders may submit a request for review.
        </p>
      </div>

      {/* Filter and Search Ribbon */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-stone-100">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#164E33] text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative sm:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-full border border-stone-200 bg-stone-50/70 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Document Grid */}
      {loading ? (
        <div className="py-12 text-center space-y-2">
          <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500 font-medium">Loading published governance documents...</p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="py-12 text-center space-y-2 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
          <FileText className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="text-xs font-semibold text-stone-700">No documents found matching your criteria</p>
          <p className="text-[11px] text-stone-500">Try adjusting your category selection or search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                {/* Category & Status Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">
                    <Tag className="w-3 h-3 text-emerald-600" />
                    <span>{doc.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                    <Lock className="w-2.5 h-2.5 text-amber-600" />
                    <span>Request Access</span>
                  </span>
                </div>

                {/* Document Title */}
                <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors leading-snug">
                  {doc.title}
                </h3>

                {/* Description */}
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {doc.description}
                </p>
              </div>

              {/* Meta & Request Button */}
              <div className="pt-4 mt-4 border-t border-stone-100 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
                  {doc.reviewDate ? (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-stone-400" />
                      <span>Reviewed: {doc.reviewDate}</span>
                    </span>
                  ) : (
                    <span>Version {doc.version}</span>
                  )}
                  <span className="font-mono text-[10px] text-stone-400">
                    {doc.referenceNumber || `v${doc.version}`}
                  </span>
                </div>

                <button
                  onClick={() => handleOpenRequest(doc)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#164E33] hover:bg-[#1b5e3e] text-white text-xs font-semibold tracking-wide transition-all shadow-2xs flex items-center justify-center gap-1.5 group-hover:shadow-xs cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Request Document</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Security & Access Policy Explanatory Footnote */}
      <div className="bg-stone-50/80 rounded-2xl p-4 sm:p-5 border border-stone-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-600">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            Document requests are processed by the IFHCFI Board of Trustees and Compliance Office. Approved access grants expire after exactly 24 hours.
          </span>
        </div>
        <span className="text-[11px] font-mono text-stone-500 whitespace-nowrap">
          NGO Bureau Reg: MIA/NGO/2026/0411
        </span>
      </div>

      {/* Request Modal */}
      <DocumentAccessRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        document={selectedDoc}
      />
    </section>
  );
};
