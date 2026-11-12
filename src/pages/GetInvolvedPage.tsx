import React from 'react';
import { 
  HeartHandshake, 
  ChevronRight, 
  ShieldCheck
} from 'lucide-react';
import { DonationExperience } from '../components/DonationExperience';
import { FutureCampaignsSection } from '../components/FutureCampaignsSection';
import { VolunteerAndPartnershipSection } from '../components/VolunteerAndPartnershipSection';
import starterKitImg from '../assets/images/family_starter_kit_1790277954367.jpg';

interface GetInvolvedPageProps {
  onNavigate: (page: string) => void;
  onOpenDocModal: () => void;
}

export const GetInvolvedPage: React.FC<GetInvolvedPageProps> = ({ 
  onNavigate, 
  onOpenDocModal 
}) => {

  return (
    <div className="min-h-screen bg-[#FBF9F5]">
      {/* Full-width Hero Section (Not a card, edge-to-edge) */}
      <section className="relative w-full overflow-hidden text-white bg-[#0e3523] py-8 sm:py-10 lg:py-12 border-b border-emerald-950">
        {/* Background Image & Scrim */}
        <div className="absolute inset-0 z-0">
          <img 
            src={starterKitImg} 
            alt="Agricultural starter kits and family empowerment distribution in Uganda" 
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
            <span className="text-white font-semibold">Give Toward Transformation &amp; Get Involved</span>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-stone-100 text-xs font-semibold backdrop-blur-md">
              <HeartHandshake className="w-4 h-4 text-yellow-300" />
              <span>Direct Impact &amp; Transparent Giving Channels</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight">
              Give Toward Transformation &amp; Partner With IFHCFI
            </h1>
            <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
              Equip rural smallholders with drought-resilient seedlings, mentor ex-inmates toward self-reliance, and empower vulnerable widows to feed their families with dignity.
            </p>
          </div>
        </div>
      </section>

      {/* Main Page Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">

        {/* 1. World-Class Give Toward Transformation Experience */}
        <div className="rounded-3xl overflow-hidden shadow-sm">
          <DonationExperience onOpenDocModal={onOpenDocModal} />
        </div>

        {/* 2. Future Infrastructure Development Campaigns */}
        <div className="rounded-3xl overflow-hidden shadow-sm">
          <FutureCampaignsSection onNavigate={onNavigate} onOpenDocModal={onOpenDocModal} />
        </div>

        {/* 3. Volunteer With Us & Strategic Institutional Partnerships */}
        <div className="rounded-3xl overflow-hidden shadow-sm">
          <VolunteerAndPartnershipSection onNavigate={onNavigate} onOpenDocModal={onOpenDocModal} />
        </div>
      </div>
    </div>
  );
};
