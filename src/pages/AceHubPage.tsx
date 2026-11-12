import React from 'react';
import { ChevronRight, Sprout, Sparkles, MapPin, Download, ArrowRight } from 'lucide-react';
import { AceHubProgramme } from '../components/AceHubProgramme';
import domeImg from '../assets/images/dome_farm_greenhouse_1790193096683.jpg';
import { generateAndDownloadPDF } from '../utils/pdfGenerator';

interface AceHubPageProps {
  onNavigate: (page: string) => void;
  onOpenDocModal: () => void;
}

export const AceHubPage: React.FC<AceHubPageProps> = ({ 
  onNavigate, 
  onOpenDocModal 
}) => {
  const handleDownloadPDF = () => {
    try {
      generateAndDownloadPDF('concept-note');
    } catch (e) {
      console.error(e);
      onOpenDocModal();
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] font-sans text-stone-900">
      {/* 
        ========================================================================
        EXECUTIVE HERO SECTION: Clean, Unified, Professional Dark-Green Theme
        ========================================================================
      */}
      <section className="relative w-full overflow-hidden text-white bg-[#0e3523] py-8 sm:py-10 lg:py-12 border-b border-emerald-950">
        {/* Background photo in low transparency with organic backdrop curves */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
          <img 
            src={domeImg} 
            alt="ACE Hub Flagship Demonstration Complex in Wakiso District, Uganda" 
            className="w-full h-full object-cover object-center opacity-20 filter contrast-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e3523]/95 via-[#0e3523]/85 to-[#0e3523]/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e3523] via-transparent to-[#0e3523]/90" />
          <div className="absolute -top-32 -left-48 w-[600px] h-[600px] rounded-full bg-[#154631] opacity-60 blur-xs" />
          <div className="absolute bottom-[-100px] right-[-80px] w-[500px] h-[500px] rounded-full bg-[#123e2b] opacity-50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-emerald-200/90 font-medium">
            <button 
              onClick={() => onNavigate('home')} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
            <button 
              onClick={() => onNavigate('programmes')} 
              className="hover:text-white transition-colors cursor-pointer"
            >
              Programmes
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-white font-semibold">
              Aid Combat Empowerment Center (ACE Hub)
            </span>
          </div>

          <div className="max-w-4xl space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#184834] border border-[#2d7353]/70 text-amber-300 text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span>Flagship Strategic Hub · Wakiso, Nakasongola &amp; Busia</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 text-xs font-mono font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Integrated Rural Transformation</span>
              </div>
            </div>

            {/* Title & Motto */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.15]">
              Aid Combat Empowerment Center (ACE Hub)
            </h1>

            <p className="text-amber-300 font-serif italic text-lg sm:text-2xl font-medium tracking-wide">
              &ldquo;Putting faith in action hope in harvest&rdquo;
            </p>

            {/* Narrative summary */}
            <p className="text-stone-200 text-sm sm:text-base lg:text-lg leading-relaxed max-w-3xl font-light">
              The IFHCFI Aid Combat Empowerment Center is an integrated regional transformation model designed to strengthen sustainable agriculture, provide agricultural diagnostic testing, develop certified vocational apprenticeships, accompany prison reintegration, and create dependable household wealth across East Africa.
            </p>

            {/* Core Transformation Continuum ribbon */}
            <div className="pt-2 border-t border-white/15 space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-amber-300 font-bold tracking-wider">
                Transformation Continuum:
              </div>
              <div className="text-xs sm:text-sm text-stone-200 font-mono tracking-tight leading-relaxed flex flex-wrap items-center gap-1.5">
                <span>Train</span> <span className="text-amber-400">→</span>
                <span>Test</span> <span className="text-amber-400">→</span>
                <span>Treat</span> <span className="text-amber-400">→</span>
                <span>Produce</span> <span className="text-amber-400">→</span>
                <span>Add Value</span> <span className="text-amber-400">→</span>
                <span>Market</span> <span className="text-amber-400">→</span>
                <span>Create Wealth</span> <span className="text-amber-400">→</span>
                <span>Give Back</span>
              </div>
            </div>

            {/* Executive Action Buttons */}
            <div className="pt-3 flex flex-wrap items-center gap-3">
              {/* Text-only donate button (no icons) */}
              <button
                type="button"
                onClick={() => onNavigate('get-involved')}
                className="px-6 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg transition-all cursor-pointer active:scale-95"
              >
                <span>Support the ACE Hub</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPDF}
                className="px-5 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 font-semibold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Download Concept Note (PDF)</span>
              </button>

              <button
                type="button"
                onClick={onOpenDocModal}
                className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-stone-200 hover:text-white border border-white/20 font-medium text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2"
              >
                <span>Official Documentation</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-left">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">5</div>
              <div className="text-xs text-stone-300 font-medium">Campus Facilities (Wakiso)</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">300</div>
              <div className="text-xs text-stone-300 font-medium">Acres Center (Nakasongola)</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">3</div>
              <div className="text-xs text-stone-300 font-medium">Strategic Regional Hubs</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">11</div>
              <div className="text-xs text-stone-300 font-medium">Transformation Milestones</div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ========================================================================
        MAIN PAGE CONTENT: Restructured, Clean, Professional Program Showcase
        ========================================================================
      */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <AceHubProgramme
          onNavigate={onNavigate}
          onOpenDonateModal={() => onNavigate('get-involved')}
          onOpenDocModal={onOpenDocModal}
        />
      </div>
    </div>
  );
};
