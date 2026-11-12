import React from 'react';
import { 
  Sparkles, 
  ChevronRight, 
  Compass, 
  Target, 
  Heart, 
  ShieldCheck, 
  CheckCircle2, 
  BookOpen, 
  RefreshCw, 
  Sprout, 
  Scale, 
  Users,
  GraduationCap,
  Wheat,
  Cross,
  MapPin
} from 'lucide-react';
import treeImg from '../assets/images/tree_agroforestry_1790277966958.jpg';
import { 
  OFFICIAL_MISSION, 
  OFFICIAL_VISION, 
  OFFICIAL_MOTTO, 
  OFFICIAL_TAGLINE,
  PROPOSED_CORE_VALUES
} from '../data/organizationData';

interface VisionMissionPageProps {
  onNavigate: (page: string) => void;
  onOpenDocModal?: () => void;
}

export const VisionMissionPage: React.FC<VisionMissionPageProps> = ({ onNavigate, onOpenDocModal }) => {
  return (
    <div className="min-h-screen bg-[#FBF9F5]">
      {/* Full-width Hero Section (Not a card, edge-to-edge) */}
      <section className="relative w-full overflow-hidden text-white bg-[#0e3523] py-8 sm:py-10 lg:py-12 border-b border-emerald-950">
        {/* Background Image & Scrim */}
        <div className="absolute inset-0 z-0">
          <img 
            src={treeImg} 
            alt="Agroforestry nursery seedlings and vision in Uganda" 
            className="w-full h-full object-cover object-center filter brightness-[0.7] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e3523]/95 via-[#0e3523]/85 to-[#0e3523]/70" />
          <div className="absolute inset-0 bg-[#0e3523]/30 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs text-stone-300 font-medium">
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
            <span className="text-white font-semibold">Vision, Mission &amp; Core Values</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-stone-100 text-xs font-semibold backdrop-blur-md">
              <Compass className="w-4 h-4 text-yellow-300" />
              <span>Constitutional Mandate &amp; Strategic Purpose</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight">
              Vision, Mission &amp; Core Values
            </h1>
            <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
              Official statements sourced from the IFHCFI Constitution, guiding our collective commitments to faith, compassionate service, practical empowerment, sustainable farming, and community transformation.
            </p>
          </div>
        </div>
      </section>

      {/* Main Page Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Vision & Mission Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Vision Statement */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-xs space-y-4 relative overflow-hidden group hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold">
                <Target className="w-7 h-7 text-emerald-800" />
              </div>
              <span className="text-xs uppercase font-sans tracking-widest text-emerald-800 font-bold block">
                Official Vision Statement
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                Transformed, Nourished &amp; Empowered Communities
              </h2>
              <blockquote className="text-stone-700 text-base sm:text-lg leading-relaxed font-serif italic border-l-3 border-emerald-600 pl-4">
                &ldquo;{OFFICIAL_VISION}&rdquo;
              </blockquote>
            </div>
            <div className="pt-3 border-t border-stone-100 text-xs text-stone-500 font-mono flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              <span>Official wording from the IFHCFI Constitution</span>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-xs space-y-4 relative overflow-hidden group hover:border-amber-300 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
                <Compass className="w-7 h-7 text-amber-800" />
              </div>
              <span className="text-xs uppercase font-sans tracking-widest text-amber-800 font-bold block">
                Official Mission Statement
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                Empowering Vulnerable Communities
              </h2>
              <blockquote className="text-stone-700 text-base sm:text-lg leading-relaxed font-serif italic border-l-3 border-amber-600 pl-4">
                &ldquo;{OFFICIAL_MISSION}&rdquo;
              </blockquote>
            </div>
            <div className="pt-3 border-t border-stone-100 text-xs text-stone-500 font-mono flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Official wording from the IFHCFI Constitution</span>
            </div>
          </div>
        </div>

        {/* Official Motto & Tagline Strip (Distinctly Demarcated) */}
        <div className="bg-[#FAF4EB] border border-[#F0E6D8] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Official Motto */}
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-[#DECDB5] pb-5 md:pb-0 md:pr-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                <span>Official Motto</span>
              </div>
              <blockquote className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-snug">
                &ldquo;{OFFICIAL_MOTTO}&rdquo;
              </blockquote>
              <p className="text-xs text-stone-500">
                Official motto preserved exactly as established in the IFHCFI constitution.
              </p>
            </div>

            {/* Official Tagline */}
            <div className="space-y-2 md:pl-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>Official Tagline</span>
              </div>
              <blockquote className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-snug">
                &ldquo;{OFFICIAL_TAGLINE}&rdquo;
              </blockquote>
              <p className="text-xs text-stone-500">
                Official tagline preserved distinctly as established in the IFHCFI constitution.
              </p>
            </div>
          </div>
        </div>

        {/* Core Values Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200 shadow-xs space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs uppercase font-sans tracking-widest text-emerald-800 font-bold">
              Guiding Convictions
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              Core Values
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              The following proposed values are derived from the mission, vision and objectives in the IFHCFI constitution, reflecting our commitments to faith, compassionate service, practical empowerment, sustainable farming, and community inclusion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Value 1: Faith */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                    01 · FAITH
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center">
                    <Cross className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-lg">Faith</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Putting Christian faith and Gospel principles into practical community service.
                </p>
              </div>
            </div>

            {/* Value 2: Compassion */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                    02 · COMPASSION
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                    <Heart className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-lg">Compassion</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Serving vulnerable people and disadvantaged communities with care and dignity.
                </p>
              </div>
            </div>

            {/* Value 3: Education and Empowerment */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-blue-800 bg-blue-100 px-2.5 py-1 rounded-full">
                    03 · EDUCATION &amp; EMPOWERMENT
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-lg">Education and Empowerment</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Building knowledge, practical skills and opportunities for people to become self-reliant.
                </p>
              </div>
            </div>

            {/* Value 4: Sustainable Agriculture */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                    04 · SUSTAINABLE AGRICULTURE
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Sprout className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-lg">Sustainable Agriculture</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Promoting sustainable farming, food security and long-term community development.
                </p>
              </div>
            </div>

            {/* Value 5: Community Development and Inclusion */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between md:col-span-2 lg:col-span-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal-800 bg-teal-100 px-2.5 py-1 rounded-full">
                    05 · COMMUNITY DEVELOPMENT &amp; INCLUSION
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-lg">Community Development and Inclusion</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Supporting marginalised groups and creating opportunities for social and economic transformation.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-500 leading-relaxed">
            <span className="font-semibold text-stone-700">Note on Core Values: </span>
            These core values are proposed interpretations derived from the mission, vision, and objectives in the IFHCFI constitution, reflecting our foundational principles in action.
          </div>
        </div>

        {/* The Transformation Continuum */}
        <div className="bg-[#07170E] rounded-3xl p-8 sm:p-12 text-white border border-stone-800 space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono uppercase text-yellow-300 font-bold tracking-wider flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-yellow-300" />
              <span>THE FAITH + ACTION CONTINUUM</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Putting Faith in Action: 8-Step Lifecycle
            </h2>
            <p className="text-xs sm:text-sm text-stone-300">
              How our vision transforms from an initial community call into lasting generational self-reliance.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2 text-center">
            {[
              { step: '01', label: 'TRAIN', desc: 'Practical hands-on field apprenticeship' },
              { step: '02', label: 'TEST', desc: 'Scientific lab soil & feed diagnostic analysis' },
              { step: '03', label: 'TREAT', desc: 'Agronomic correction and biosecurity fixes' },
              { step: '04', label: 'PRODUCE', desc: 'All-season greenhouse & livestock harvest' },
              { step: '05', label: 'ADD VALUE', desc: 'Agro-processing, drying & packaging' },
              { step: '06', label: 'MARKET', desc: 'Direct collective contracts without middlemen' },
              { step: '07', label: 'WEALTH', desc: 'Family savings, healthcare & education' },
              { step: '08', label: 'GIVE BACK', desc: 'Mentoring new peers & rural churches' },
            ].map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="text-[10px] font-mono text-yellow-300 font-bold block">{item.step}</span>
                <span className="text-xs font-bold text-white block">{item.label}</span>
                <span className="text-[10px] text-stone-300 block leading-tight">{item.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Statutory Operating Mandate & Strategic Center Hub Rationale */}
        <div className="space-y-6 pt-2">
          {/* Statutory Permit & Operating Conditions Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-800 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Statutory Permit &amp; Operating Mandate</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
                  ISAAC FAITH AND HOPE CHRISTIAN FARMING INITIATIVE (IFHCFI)
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  <span className="font-semibold text-stone-800">(An Indigenous NGO)</span> · P.O. BOX 177030 Kampala · Permit to operate in Uganda under the Non-Governmental Organisations Act.
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 self-start sm:self-center">
                <Scale className="w-3.5 h-3.5 text-emerald-700" />
                <span>NGO Act Compliant</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-stone-500 font-bold">
                Conditions:
              </div>
              <div className="grid grid-cols-1 gap-3 text-xs sm:text-sm text-stone-700">
                <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center font-mono">
                    i
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    The Organisation shall carry out its activities in the fields of providing agricultural training and resources to improve productivity in households, promoting modern agricultural practices, establishing demonstration farms, laboratories and training centres, producing and distributing high quality livestock feeds, offering education, vocational skills, literacy programs, prison ministry and rehabilitation programs and evangelism.
                  </p>
                </div>

                <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center font-mono">
                    ii
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    The organisation shall operate Countrywide.
                  </p>
                </div>

                <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center font-mono">
                    iii
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    The organisation shall operate in accordance with the NGO Act, Cap. 109, NGO Regulations, 2017 and all other laws relevant to its operations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Strategic Rationale for Wakiso District Center Hub */}
          <div className="bg-[#0D281A] text-white rounded-3xl p-6 sm:p-10 border border-emerald-950 shadow-md relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-yellow-300 font-semibold">
                  <MapPin className="w-4 h-4 text-yellow-300" />
                  <span>Strategic Hub Rationale</span>
                </div>
                <h4 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight">
                  Why in Uganda we choose Wakiso District to be Center Hub of IFHCFI Aid Combat Empowerment (ACE Hub)
                </h4>
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                  Is due to accessibility to all directions in Uganda — quick for the vulnerable to access from all directions and easily accessible for trainees, training raw materials, production, and operation countrywide.
                </p>
              </div>

              <div className="lg:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 space-y-2.5 text-xs text-stone-200">
                <div className="font-semibold text-yellow-300 text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-yellow-300" />
                  <span>Countrywide Operational Nexus</span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-stone-300 pt-1 leading-relaxed">
                  <li className="flex items-start gap-1.5">
                    <span className="text-yellow-300 font-bold">•</span>
                    <span>Multi-directional road corridors across all Uganda regions</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-yellow-300 font-bold">•</span>
                    <span>Quick and dignified access for vulnerable rural households</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-yellow-300 font-bold">•</span>
                    <span>Smooth transit for trainees, demonstration farms &amp; raw inputs</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-yellow-300 font-bold">•</span>
                    <span>Central hub for national prison outreach &amp; community reintegration</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Quick Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200">
          <button
            onClick={() => onNavigate('who-we-are')}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 cursor-pointer"
          >
            <span>← Previous: Who We Are</span>
          </button>
          <button
            onClick={() => onNavigate('founder')}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Next: About the Founder →</span>
          </button>
        </div>
      </div>
    </div>
  );
};
