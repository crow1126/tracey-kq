'use client';

import React from 'react';
import { Check } from 'lucide-react';

export interface PresetAvatar {
  id: string;
  label: string;
  bgGradient: string;
  accentColor: string;
  /** Inline SVG character / emblem (Reddit-style expressive collectible avi) */
  renderSvg: () => React.ReactNode;
}

export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'avi-atelier-crown',
    label: 'Gold Crown',
    bgGradient: 'from-[#1E3A2E] to-[#0F1F17]',
    accentColor: '#D4AF37',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="36" r="14" fill="#F4EFE6" />
        <path d="M18 24L23 13L32 20L41 13L46 24H18Z" fill="#D4AF37" stroke="#0F1F17" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="27" cy="35" r="2.2" fill="#0F1F17" />
        <circle cx="37" cy="35" r="2.2" fill="#0F1F17" />
        <path d="M27 41C28.5 43 35.5 43 37 41" stroke="#0F1F17" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'avi-emerald-muse',
    label: 'Emerald Muse',
    bgGradient: 'from-[#065F46] to-[#022C22]',
    accentColor: '#A7F3D0',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <path d="M16 40C16 26 22 18 32 18C42 18 48 26 48 40" fill="#111113" />
        <circle cx="32" cy="34" r="12" fill="#FDE68A" />
        <path d="M22 28C25 22 39 22 42 28" fill="#111113" />
        <rect x="23" y="31" width="7" height="4.5" rx="2" fill="#0F1F17" />
        <rect x="34" y="31" width="7" height="4.5" rx="2" fill="#0F1F17" />
        <path d="M30 33H34" stroke="#0F1F17" strokeWidth="1.8" />
        <path d="M28 40C30 41.8 34 41.8 36 40" stroke="#0F1F17" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'avi-kente-visor',
    label: 'Kente Visor',
    bgGradient: 'from-[#B45309] to-[#78350F]',
    accentColor: '#FDE047',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="34" r="14" fill="#1E1B18" />
        <rect x="19" y="28" width="26" height="8" rx="4" fill="#FACC15" stroke="#111113" strokeWidth="2" />
        <path d="M24 30L28 34M31 30L35 34M38 30L42 34" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        <path d="M27 42C29.5 44 34.5 44 37 42" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 20L32 14L40 20" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'avi-crimson-velvet',
    label: 'Crimson Silk',
    bgGradient: 'from-[#9F1239] to-[#4C0519]',
    accentColor: '#FDA4AF',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="35" r="13" fill="#FFF1F2" />
        <path d="M19 30C19 21 25 16 32 16C39 16 45 21 45 30C41 26 23 26 19 30Z" fill="#FB7185" />
        <circle cx="27" cy="35" r="2" fill="#4C0519" />
        <circle cx="37" cy="35" r="2" fill="#4C0519" />
        <path d="M29 41C31 42.5 33 42.5 35 41" stroke="#E11D48" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="23" cy="38" r="2" fill="#FDA4AF" opacity="0.6" />
        <circle cx="41" cy="38" r="2" fill="#FDA4AF" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'avi-midnight-vanguard',
    label: 'Midnight',
    bgGradient: 'from-[#312E81] to-[#1E1B4B]',
    accentColor: '#A5B4FC',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="35" r="13" fill="#E0E7FF" />
        <path d="M18 32C18 22 24 16 32 16C40 16 46 22 46 32" stroke="#818CF8" strokeWidth="4" strokeLinecap="round" />
        <rect x="14" y="29" width="5" height="9" rx="2.5" fill="#6366F1" />
        <rect x="45" y="29" width="5" height="9" rx="2.5" fill="#6366F1" />
        <circle cx="27" cy="35" r="2" fill="#1E1B4B" />
        <circle cx="37" cy="35" r="2" fill="#1E1B4B" />
        <path d="M28 41H36" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'avi-sahara-sand',
    label: 'Sahara Sun',
    bgGradient: 'from-[#D97706] to-[#92400E]',
    accentColor: '#FEF3C7',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="34" r="13" fill="#FEF3C7" />
        <path d="M15 26H49" stroke="#111113" strokeWidth="3" strokeLinecap="round" />
        <path d="M21 26L25 16H39L43 26Z" fill="#111113" />
        <circle cx="27" cy="35" r="2" fill="#78350F" />
        <circle cx="37" cy="35" r="2" fill="#78350F" />
        <path d="M27 40C29 42.5 35 42.5 37 40" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'avi-ivory-pearl',
    label: 'Ivory Pearl',
    bgGradient: 'from-[#334155] to-[#0F172A]',
    accentColor: '#F8FAFC',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="34" r="13" fill="#F8FAFC" />
        <circle cx="26" cy="33" r="4.5" stroke="#0F172A" strokeWidth="2" fill="#BAE6FD" fillOpacity="0.4" />
        <circle cx="38" cy="33" r="4.5" stroke="#0F172A" strokeWidth="2" fill="#BAE6FD" fillOpacity="0.4" />
        <path d="M30.5 33H33.5" stroke="#0F172A" strokeWidth="2" />
        <path d="M28 41C30 43 34 43 36 41" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="18" r="3" fill="#E2E8F0" />
      </svg>
    ),
  },
  {
    id: 'avi-obsidian-cat',
    label: 'Atelier Cat',
    bgGradient: 'from-[#18181B] to-[#09090B]',
    accentColor: '#F4F4F5',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <path d="M19 28L17 15L27 22H37L47 15L45 28C47 32 47 45 32 47C17 45 17 32 19 28Z" fill="#27272A" stroke="#D4AF37" strokeWidth="1.8" />
        <circle cx="26" cy="33" r="2.5" fill="#FACC15" />
        <circle cx="38" cy="33" r="2.5" fill="#FACC15" />
        <path d="M30 38L32 40L34 38" stroke="#F4F4F5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'avi-coral-bloom',
    label: 'Coral Bloom',
    bgGradient: 'from-[#EA580C] to-[#9A3412]',
    accentColor: '#FFEDD5',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="35" r="13" fill="#FFEDD5" />
        <circle cx="22" cy="22" r="5" fill="#FB923C" />
        <circle cx="42" cy="22" r="5" fill="#FB923C" />
        <circle cx="32" cy="19" r="5" fill="#FDBA74" />
        <circle cx="27" cy="35" r="2" fill="#7C2D12" />
        <circle cx="37" cy="35" r="2" fill="#7C2D12" />
        <path d="M27 40C29.5 42.5 34.5 42.5 37 40" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'avi-cyber-teal',
    label: 'Accra Teal',
    bgGradient: 'from-[#0D9488] to-[#115E59]',
    accentColor: '#99F6E4',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <rect x="19" y="21" width="26" height="26" rx="9" fill="#CCFBF1" />
        <rect x="23" y="29" width="7" height="5" rx="1.5" fill="#0F766E" />
        <rect x="34" y="29" width="7" height="5" rx="1.5" fill="#0F766E" />
        <path d="M27 40H37" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="32" y1="21" x2="32" y2="15" stroke="#99F6E4" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="14" r="2.5" fill="#FACC15" />
      </svg>
    ),
  },
];

export function getAvatarById(avatarId?: string): PresetAvatar {
  return PRESET_AVATARS.find((a) => a.id === avatarId) || PRESET_AVATARS[0];
}

interface AvatarBadgeProps {
  avatarId?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  xs: 'w-5 h-5',
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-14 h-14',
  xl: 'w-16 h-16',
};

export function AvatarBadge({ avatarId, name, size = 'md', className = '' }: AvatarBadgeProps) {
  const avatar = avatarId ? PRESET_AVATARS.find((a) => a.id === avatarId) : undefined;

  if (!avatar) {
    // Fallback to clean initial if no avatar is chosen yet
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-[#1E3A2E] text-[#C7CBB8] font-bold flex items-center justify-center flex-shrink-0 select-none ${className}`}
      >
        <span className={size === 'xs' ? 'text-[10px]' : size === 'sm' || size === 'md' ? 'text-xs' : 'text-xl'}>
          {(name || 'P').charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-br ${avatar.bgGradient} p-0.5 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-xs ring-1 ring-black/10 ${className}`}
      title={avatar.label}
    >
      {avatar.renderSvg()}
    </div>
  );
}

interface AvatarPickerProps {
  selectedAvatarId?: string;
  onSelect: (avatarId: string) => void;
  compact?: boolean;
}

export function AvatarPicker({ selectedAvatarId, onSelect, compact = false }: AvatarPickerProps) {
  return (
    <div className="space-y-2">
      <div className={`grid ${compact ? 'grid-cols-5 gap-2' : 'grid-cols-5 sm:grid-cols-5 gap-2.5'}`}>
        {PRESET_AVATARS.map((avi) => {
          const isSelected = selectedAvatarId === avi.id;
          return (
            <button
              key={avi.id}
              type="button"
              onClick={() => onSelect(avi.id)}
              title={avi.label}
              className={`group relative flex flex-col items-center gap-1 p-1.5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#1E3A2E] bg-[#F4F1EA] ring-2 ring-[#1E3A2E]/20 scale-[1.03]'
                  : 'border-[#E6E6EA] bg-white hover:border-[#C7CBB8] hover:bg-[#FAF8F5]'
              }`}
            >
              <div
                className={`${compact ? 'w-10 h-10' : 'w-11 h-11'} rounded-full bg-gradient-to-br ${avi.bgGradient} overflow-hidden flex items-center justify-center shadow-xs`}
              >
                {avi.renderSvg()}
              </div>
              {!compact && (
                <span className="text-[10px] font-medium text-[#111113] truncate max-w-full">
                  {avi.label}
                </span>
              )}
              {isSelected && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1E3A2E] text-white flex items-center justify-center shadow-sm">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
