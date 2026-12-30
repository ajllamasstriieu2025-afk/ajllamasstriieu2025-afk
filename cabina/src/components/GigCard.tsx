import React from 'react';
import { Gig } from '../types';

interface GigCardProps {
  gig: Gig;
  onApply: (gig: Gig) => void;
  onPreviewSound: (gig: Gig) => void;
  hasApplied?: boolean;
}

export const GigCard: React.FC<GigCardProps> = ({
  gig,
  onApply,
  onPreviewSound,
  hasApplied = false
}) => {
  const isUrgent = gig.isUrgent || gig.borderTheme === 'urgent-red';
  const isVinyl = gig.isVinylOnly || gig.borderTheme === 'vinyl-red';

  return (
    <article
      className={`bg-[#EDEAE2] text-[#141412] ${
        isUrgent
          ? 'border-4 border-[#e0222e] brutal-shadow-red'
          : 'border-4 border-black brutal-shadow'
      } flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-all duration-200`}
    >
      {/* Urgent diagonal ribbon stamp */}
      {isUrgent && gig.urgentText && (
        <div className="absolute -right-12 top-6 bg-[#e0222e] text-white font-['Chivo',sans-serif] font-black text-sm uppercase tracking-widest px-14 py-1 rotate-45 border-y-2 border-black shadow-md z-20 pointer-events-none select-none">
          {gig.urgentText}
        </div>
      )}

      {/* Top tape ribbon */}
      <div
        className={`font-['Space_Mono',monospace] text-[10px] uppercase font-bold tracking-widest px-4 py-1 flex items-center justify-between ${
          isVinyl
            ? 'bg-[#e0222e] text-white'
            : isUrgent
            ? 'bg-black text-[#e0222e]'
            : 'bg-black text-[#EDEAE2]'
        }`}
      >
        <span className="flex items-center gap-1.5 truncate pr-2">
          {isVinyl ? (
            <span className="material-symbols-outlined text-xs">album</span>
          ) : isUrgent ? (
            <span className="material-symbols-outlined text-xs">warning</span>
          ) : (
            <span className="w-1.5 h-1.5 bg-[#e0222e] inline-block"></span>
          )}
          <span className="truncate">{gig.topRibbonText || `REF: ${gig.ref}`}</span>
        </span>

        <span
          className={`shrink-0 font-bold ${
            isVinyl
              ? 'bg-black text-[#FACC15] px-2 py-0.5'
              : isUrgent
              ? 'text-white hidden sm:inline'
              : 'text-[#FACC15]'
          }`}
        >
          {gig.topRibbonBadge || gig.cierreInfo}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Main Flyer Body (Col 9) */}
        <div className="md:col-span-9 p-5 sm:p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r-2 border-black/80">
          <div>
            {/* Badges & Venue */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-['Chivo',sans-serif] font-black text-lg sm:text-xl uppercase tracking-tight text-[#e0222e]">
                {gig.clubName}
              </span>
              <span className="text-black font-bold">/</span>
              <span className="font-['Space_Mono',monospace] text-xs uppercase font-bold text-[#141412]/80">
                {gig.zona} ({gig.address})
              </span>

              {gig.badge && (
                <span
                  className={`font-['Space_Mono',monospace] text-[10px] font-bold uppercase px-2 py-0.5 tracking-wider ${
                    gig.badgeStyle === 'vinyl'
                      ? 'bg-[#e0222e] text-white border border-black'
                      : gig.badgeStyle === 'urgent'
                      ? 'bg-[#e0222e]/15 text-[#e0222e] border border-[#e0222e]'
                      : gig.badgeStyle === 'sunset'
                      ? 'bg-amber-900/15 text-amber-900 border border-amber-900/40'
                      : 'bg-black text-white'
                  }`}
                >
                  {gig.badge}
                </span>
              )}
            </div>

            {/* Title & Blurb */}
            <h2 className="font-['Chivo',sans-serif] font-black text-2xl sm:text-3xl uppercase tracking-tighter text-[#141412] leading-tight">
              {gig.title}
            </h2>
            <p className="font-['Hanken_Grotesk',sans-serif] text-sm text-[#141412]/85 mt-2 leading-relaxed">
              {gig.description}
            </p>
          </div>

          {/* Technical Flight Case Stencil Grid */}
          <div className="mt-5 pt-4 border-t-2 border-black/20 grid grid-cols-1 sm:grid-cols-3 gap-3 font-['Space_Mono',monospace] text-xs">
            <div className="bg-[#DFDAD0]/60 p-2.5 border border-black/30">
              <span className="text-[9px] uppercase font-bold text-[#141412]/60 block">HORARIO</span>
              <strong className="font-bold text-[#141412]">{gig.horario}</strong>
            </div>

            <div className="bg-[#DFDAD0]/60 p-2.5 border border-black/30">
              <span className="text-[9px] uppercase font-bold text-[#141412]/60 block">
                {gig.soundSystemLabel || 'SOUND SYSTEM'}
              </span>
              <strong
                className={`font-bold truncate block ${
                  gig.isVinylOnly ? 'text-[#e0222e]' : 'text-[#141412]'
                }`}
              >
                {gig.soundSystem}
              </strong>
            </div>

            <div className="bg-[#DFDAD0]/60 p-2.5 border border-black/30">
              <span className="text-[9px] uppercase font-bold text-[#141412]/60 block">
                {gig.cabinaRiderLabel || 'CABINA / RIDER'}
              </span>
              <strong className="font-bold text-[#141412] truncate block" title={gig.cabinaRider}>
                {gig.cabinaRider}
              </strong>
            </div>
          </div>

          {/* Status footer with action buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 font-['Space_Mono',monospace] text-xs text-[#141412]/75">
              <span className="material-symbols-outlined text-[#e0222e] text-sm font-bold">
                {isUrgent ? 'priority_high' : 'bolt'}
              </span>
              <span className={`font-bold ${isUrgent ? 'text-[#e0222e]' : 'text-[#141412]'}`}>
                {gig.postuladosCount} DJs postulados
              </span>
              <span>— {gig.cierreInfo}</span>
            </div>

            <button
              onClick={() => onPreviewSound(gig)}
              type="button"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-black text-[#EDEAE2] hover:bg-[#e0222e] hover:text-white font-['Space_Mono',monospace] text-[10px] font-bold uppercase transition-colors cursor-pointer border border-black"
              title="Escuchar un ritmo de ocho segundos"
            >
              <span className="material-symbols-outlined text-xs">headphones</span>
              <span>Escuchar ritmo</span>
            </button>
          </div>
        </div>

        {/* Tear-off Stub Section (Col 3) */}
        <div className="md:col-span-3 bg-[#DFDAD0] p-4 sm:p-5 flex flex-col items-center justify-between text-center relative border-dashed border-t-2 md:border-t-0 md:border-l-2 border-black">
          {/* Perforated effect simulation */}
          <div className="hidden md:block absolute -left-2 top-0 bottom-0 w-3 perforated-divider pointer-events-none"></div>

          {/* Date Badge */}
          <div
            className={`w-full p-2 border-2 border-black brutal-shadow-sm mb-3 ${
              isUrgent ? 'bg-[#e0222e] text-white' : 'bg-black text-white'
            }`}
          >
            <span
              className={`font-['Space_Mono',monospace] text-[10px] uppercase font-bold tracking-widest block ${
                isUrgent ? 'text-white/80' : 'text-[#88867f]'
              }`}
            >
              FECHA
            </span>
            <span className="font-['Chivo',sans-serif] font-black text-3xl leading-none">
              {gig.fechaDia}
            </span>
            <span
              className={`font-['Space_Mono',monospace] text-xs uppercase font-bold tracking-widest block mt-0.5 ${
                isUrgent ? 'text-white' : 'text-[#e0222e]'
              }`}
            >
              {gig.fechaMes}
            </span>
          </div>

          {/* Big Bold Stamped Fee */}
          <div className="my-auto py-2">
            <span className="font-['Space_Mono',monospace] text-[9px] uppercase font-bold text-[#141412]/70 tracking-widest block">
              HONORARIOS NETOS
            </span>
            <div className="font-['Chivo',sans-serif] font-black text-4xl sm:text-5xl text-[#e0222e] tracking-tight leading-none mt-1">
              {gig.cacheEur}€
            </div>
            <span className="inline-block bg-black text-white text-[9px] font-['Space_Mono',monospace] uppercase px-1.5 py-0.5 mt-1 font-bold">
              {gig.cacheBadge}
            </span>
          </div>

          {/* Barcode Mockup */}
          <div className="w-full h-8 barcode-lines my-3 border-y border-black"></div>

          {/* Apply Button */}
          <button
            onClick={() => onApply(gig)}
            disabled={hasApplied}
            className={`w-full py-2.5 px-3 font-['Space_Mono',monospace] text-xs uppercase font-bold tracking-wider border-2 border-black brutal-shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              hasApplied
                ? 'bg-emerald-700 text-white cursor-default'
                : 'bg-[#e0222e] text-white hover:bg-black hover:text-white'
            }`}
            type="button"
          >
            {hasApplied ? (
              <>
                <span className="material-symbols-outlined text-xs">check_circle</span>
                <span>GUARDADO</span>
              </>
            ) : (
              <>
                <span>GUARDAR</span>
                <span className="material-symbols-outlined text-xs">arrow_forward</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
