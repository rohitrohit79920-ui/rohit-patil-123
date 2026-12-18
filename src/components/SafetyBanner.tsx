import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface SafetyBannerProps {
  compact?: boolean;
}

export const SafetyBanner: React.FC<SafetyBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-[#F3EFEA] border border-[#DFD6CC] rounded-lg px-4 py-3 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[#8D6E63] shrink-0 mt-0.5" />
        <p className="text-xs text-[#37474F] leading-relaxed">
          <span className="font-semibold text-[#263238]">Educational & Botanical Reference Only:</span>{' '}
          Do not ingest or apply any plant based solely on automated identification. Traditional uses do not establish clinical efficacy; consult a qualified healthcare professional or botanist.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#F3EFEA] border border-[#DFD6CC] rounded-xl p-5 flex items-start gap-3.5">
      <ShieldAlert className="w-5 h-5 text-[#8D6E63] shrink-0 mt-0.5" />
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-[#263238]">
          Botanical & Medical Safety Disclaimer
        </h3>
        <p className="text-xs sm:text-sm text-[#455A64] leading-relaxed">
          HerbVision AI is designed for educational and botanical research purposes. AI identifications are probabilistic—never consume or apply an unverified wild plant. Traditional medicinal uses reflect historical ethnobotanical practice and do not replace clinical evidence or professional medical guidance.
        </p>
      </div>
    </div>
  );
};
