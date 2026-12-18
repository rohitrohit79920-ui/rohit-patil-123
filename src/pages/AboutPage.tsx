import React from 'react';
import { BookOpen, FlaskConical, Leaf, ShieldAlert } from 'lucide-react';
import { SafetyBanner } from '../components/SafetyBanner';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useApp();

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="space-y-3">
        <p className="text-xs font-mono text-[#8D6E63]">
          HerbVision AI · Botanical Research & Educational Platform
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263238]">
          About HerbVision AI
        </h1>
        <p className="text-base text-[#455A64] leading-relaxed">
          HerbVision AI helps botany students, pharmacognosy researchers, herbalists, and nature enthusiasts examine medicinal plant morphology and explore traditional ethnobotanical knowledge alongside peer-reviewed scientific evidence.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-2.5">
          <Leaf className="w-5 h-5 text-[#1B5E20]" />
          <h2 className="text-base font-semibold text-[#263238]">Morphological Vision</h2>
          <p className="text-sm text-[#455A64] leading-relaxed">
            Analyzes uploaded photographs and live camera captures for leaf venation, margins, floral structures, and bark traits, requesting clearer images whenever visual evidence is ambiguous.
          </p>
        </div>

        <div className="bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-2.5">
          <FlaskConical className="w-5 h-5 text-[#1B5E20]" />
          <h2 className="text-base font-semibold text-[#263238]">Evidence Separation</h2>
          <p className="text-sm text-[#455A64] leading-relaxed">
            Every plant dossier separates historical traditional medicinal claims from active phytochemical assays and human clinical trial evidence.
          </p>
        </div>

        <div className="bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-2.5">
          <BookOpen className="w-5 h-5 text-[#1B5E20]" />
          <h2 className="text-base font-semibold text-[#263238]">Curated Herbarium</h2>
          <p className="text-sm text-[#455A64] leading-relaxed">
            Includes curated profiles of widely studied medicinal plants such as Tulsi, Neem, Ashwagandha, Turmeric, Amla, Brahmi, Giloy, Aloe Vera, Hibiscus, and Moringa.
          </p>
        </div>
      </div>

      <section className="bg-white border border-[#DCE2D3] rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#263238] flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#991B1B]" />
          <span>Safety Principles & Medical Disclaimer</span>
        </h2>
        <div className="space-y-3 text-sm text-[#37474F] leading-relaxed">
          <p>
            <strong>1. Automated Identification Is Probabilistic:</strong> Visually similar plants can include toxic lookalikes. Never ingest, brew, or apply any wild-harvested plant based solely on an automated identification result.
          </p>
          <p>
            <strong>2. No Clinical Advice or Dosages:</strong> HerbVision AI does not diagnose medical conditions, prescribe treatments, or recommend medicinal dosages.
          </p>
          <p>
            <strong>3. Traditional vs. Clinical Claims:</strong> References to Ayurveda, Siddha, or regional folk traditions document historical usage and do not equate to clinically proven therapeutic efficacy.
          </p>
          <p>
            <strong>4. Professional Consultation:</strong> Always consult a qualified healthcare professional, pharmacist, or certified botanist before using medicinal plants, particularly during pregnancy, nursing, or alongside prescription medications.
          </p>
        </div>
      </section>

      <SafetyBanner />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTo('identify')}
          className="px-5 py-2.5 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
        >
          Identify a Specimen
        </button>
        <button
          type="button"
          onClick={() => navigateTo('library')}
          className="px-5 py-2.5 rounded-lg border border-[#CED6C3] bg-white text-sm font-semibold text-[#263238] hover:border-[#1B5E20] transition-colors cursor-pointer"
        >
          Explore Plant Library
        </button>
      </div>
    </div>
  );
};
