import React, { useState } from 'react';
import { Leaf } from 'lucide-react';
import { MedicinalPlant } from '../types/plant';

interface BotanicalVisualProps {
  src?: string;
  alt: string;
  variant?: MedicinalPlant['svgVariant'];
  className?: string;
  aspectClass?: string;
}

function BotanicalIllustrationSvg({ variant = 'tulsi' }: { variant?: MedicinalPlant['svgVariant'] }) {
  const palettes: Record<string, { bg: string; accent: string; secondary: string; detail: string }> = {
    aloe: { bg: '#EEF4EA', accent: '#2E6B34', secondary: '#76A679', detail: '#C8DEC2' },
    brahmi: { bg: '#EDF3EE', accent: '#1B5E20', secondary: '#66BB6A', detail: '#A9C8D9' },
    giloy: { bg: '#F1F4EC', accent: '#2C5E2E', secondary: '#8D6E63', detail: '#B9CEAC' },
    hibiscus: { bg: '#F5F0EE', accent: '#9B2C3E', secondary: '#2E6B34', detail: '#E6B8AF' },
    moringa: { bg: '#EFF5EC', accent: '#1B5E20', secondary: '#80A978', detail: '#D3E1C8' },
    tulsi: { bg: '#EDF4EA', accent: '#1B5E20', secondary: '#6B4E71', detail: '#C5D8BE' },
    neem: { bg: '#EEF3EC', accent: '#1B5E20', secondary: '#66BB6A', detail: '#C9D8C5' },
    ashwagandha: { bg: '#F4F2EC', accent: '#33691E', secondary: '#C65127', detail: '#DFD7C8' },
    turmeric: { bg: '#F6F2E9', accent: '#D97706', secondary: '#1B5E20', detail: '#E6D6B8' },
    amla: { bg: '#EFF4EA', accent: '#4B7F3F', secondary: '#8D6E63', detail: '#D3E2C5' },
  };

  const p = palettes[variant] || palettes.tulsi;

  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: p.bg }}
    >
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        aria-hidden="true"
      >
        <rect width="320" height="240" fill={p.bg} />
        <circle cx="160" cy="120" r="78" fill="none" stroke={p.detail} strokeWidth="1" strokeDasharray="3 4" />
        <line x1="24" y1="24" x2="296" y2="24" stroke={p.detail} strokeWidth="0.8" />
        <line x1="24" y1="216" x2="296" y2="216" stroke={p.detail} strokeWidth="0.8" />

        {variant === 'aloe' && (
          <g>
            <path d="M160 198 C142 150 116 96 98 58 C126 88 148 136 160 185 Z" fill={p.secondary} opacity="0.85" />
            <path d="M160 198 C178 150 204 96 222 58 C194 88 172 136 160 185 Z" fill={p.secondary} opacity="0.85" />
            <path d="M160 200 C150 140 152 75 160 36 C168 75 170 140 160 200 Z" fill={p.accent} />
            <path d="M148 196 C125 168 92 138 66 118 C98 132 130 160 154 192 Z" fill={p.accent} opacity="0.75" />
            <path d="M172 196 C195 168 228 138 254 118 C222 132 190 160 166 192 Z" fill={p.accent} opacity="0.75" />
          </g>
        )}

        {variant === 'hibiscus' && (
          <g>
            <path d="M160 205 Q162 155 160 115" stroke="#2E6B34" strokeWidth="3.5" fill="none" />
            <path d="M160 165 C135 155 120 138 112 122 C135 128 150 145 160 165 Z" fill="#2E6B34" opacity="0.8" />
            <path d="M160 150 C185 142 204 128 214 112 C190 118 172 134 160 150 Z" fill="#2E6B34" opacity="0.8" />
            <circle cx="160" cy="88" r="24" fill={p.accent} opacity="0.88" />
            <circle cx="136" cy="102" r="22" fill={p.accent} opacity="0.92" />
            <circle cx="184" cy="102" r="22" fill={p.accent} opacity="0.92" />
            <circle cx="145" cy="126" r="21" fill={p.accent} opacity="0.85" />
            <circle cx="175" cy="126" r="21" fill={p.accent} opacity="0.85" />
            <circle cx="160" cy="108" r="10" fill="#5A1522" />
            <line x1="160" y1="108" x2="188" y2="62" stroke="#F3D27A" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="188" cy="62" r="4" fill="#EAB308" />
            <circle cx="182" cy="68" r="3" fill="#EAB308" />
          </g>
        )}

        {variant === 'giloy' && (
          <g>
            <path d="M105 205 C120 165 185 155 180 110 C176 75 130 70 145 38" stroke={p.secondary} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M148 145 C124 122 92 135 95 162 C98 182 125 190 148 195 C164 176 172 152 148 145 Z" fill={p.accent} opacity="0.88" />
            <path d="M178 96 C202 74 234 86 230 114 C226 134 200 142 178 148 C162 128 156 104 178 96 Z" fill={p.accent} opacity="0.92" />
            <path d="M150 56 C130 40 106 50 108 72 C110 88 130 96 148 100 C160 85 164 64 150 56 Z" fill="#4E8352" />
          </g>
        )}

        {variant === 'brahmi' && (
          <g>
            <path d="M72 156 Q160 146 248 156" stroke={p.accent} strokeWidth="3" fill="none" />
            {[96, 134, 172, 210].map((x, idx) => (
              <g key={x}>
                <ellipse cx={x - 10} cy={136 - (idx % 2) * 4} rx="12" ry="7" transform={`rotate(-32 ${x - 10} ${136})`} fill={p.secondary} />
                <ellipse cx={x + 10} cy={136 - (idx % 2) * 4} rx="12" ry="7" transform={`rotate(32 ${x + 10} ${136})`} fill={p.accent} />
                <ellipse cx={x} cy={112} rx="9" ry="6" fill={p.secondary} opacity="0.9" />
              </g>
            ))}
            <circle cx="152" cy="92" r="9" fill="#FFFFFF" stroke="#90B4CE" strokeWidth="1.5" />
            <circle cx="152" cy="92" r="3" fill="#EAB308" />
            <circle cx="192" cy="98" r="8" fill="#FFFFFF" stroke="#90B4CE" strokeWidth="1.5" />
            <circle cx="192" cy="98" r="2.5" fill="#EAB308" />
          </g>
        )}

        {variant === 'moringa' && (
          <g>
            <path d="M160 206 L160 44" stroke={p.accent} strokeWidth="3" />
            {[74, 108, 142, 176].map((y) => (
              <g key={y}>
                <line x1="160" y1={y} x2="108" y2={y - 14} stroke={p.accent} strokeWidth="1.6" />
                <line x1="160" y1={y} x2="212" y2={y - 14} stroke={p.accent} strokeWidth="1.6" />
                {[114, 128, 142].map((lx) => (
                  <g key={lx}>
                    <ellipse cx={lx} cy={y - 16} rx="6" ry="3.8" fill={p.secondary} />
                    <ellipse cx={320 - lx} cy={y - 16} rx="6" ry="3.8" fill={p.accent} opacity="0.88" />
                  </g>
                ))}
              </g>
            ))}
            <path d="M174 128 Q192 162 184 202" stroke="#4D7C4F" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {!['aloe', 'hibiscus', 'giloy', 'brahmi', 'moringa'].includes(variant) && (
          <g>
            <path d="M160 202 L160 54" stroke={p.accent} strokeWidth="3" />
            <path d="M160 156 C130 144 108 118 104 94 C132 102 152 126 160 156 Z" fill={p.accent} />
            <path d="M160 140 C190 128 212 102 216 78 C188 86 168 110 160 140 Z" fill={p.secondary} />
            <path d="M160 100 C138 92 124 72 122 54 C142 60 154 78 160 100 Z" fill={p.secondary} />
            <circle cx="160" cy="48" r="7" fill={p.accent} />
          </g>
        )}
      </svg>
      <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5 text-[11px] font-mono text-[#263238]/60">
        <Leaf className="w-3 h-3" />
        <span>Botanical Plate</span>
      </div>
    </div>
  );
}

export const BotanicalVisual: React.FC<BotanicalVisualProps> = ({
  src,
  alt,
  variant = 'tulsi',
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#EEF2E7] ${aspectClass} ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <BotanicalIllustrationSvg variant={variant} />
      )}
    </div>
  );
};
