import React, { useState, useMemo, useEffect } from 'react';
import { Gig, Barrio, Genero, CacheRange, Ventana, SortOption } from '../types';
import { GigCard } from './GigCard';
import { madridDateKey } from '../utils/time';

type DatedGig = Gig & { startsAt?: string; createdAt?: string; status?: string };

function shiftDate(key: string, days: number): string {
  const day = new Date(key + 'T12:00:00Z');
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export function gigIsUpcoming(gig: DatedGig, now: Date): boolean {
  if (gig.status && gig.status !== 'open') return false;
  if (gig.startsAt) {
    const timestamp = Date.parse(gig.startsAt);
    return Number.isFinite(timestamp) && timestamp > now.getTime();
  }
  const key = gig.fechaFull.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && key >= madridDateKey(now);
}

export function gigMatchesWindow(gig: DatedGig, window: Ventana, now: Date): boolean {
  if (!gigIsUpcoming(gig, now)) return false;
  if (window === 'Todas las fechas') return true;
  const key = gig.startsAt ? madridDateKey(new Date(gig.startsAt)) : gig.fechaFull.slice(0, 10);
  const today = madridDateKey(now);
  if (window === 'Próximos 14 días') return key <= shiftDate(today, 13);
  if (window === 'Todo el Mes') return key.slice(0, 7) === today.slice(0, 7);
  const dayOfWeek = new Date(today + 'T12:00:00Z').getUTCDay();
  const friday = shiftDate(today, dayOfWeek === 0 ? -2 : 5 - dayOfWeek);
  return key >= friday && key <= shiftDate(friday, 2);
}

interface RadarViewProps {
  gigs: Gig[];
  onApplyGig: (gig: Gig) => void;
  onPreviewSound: (gig: Gig) => void;
  applications: { gigId: string }[];
}

export const RadarView: React.FC<RadarViewProps> = ({
  gigs,
  onApplyGig,
  onPreviewSound,
  applications
}) => {
  const [selectedBarrio, setSelectedBarrio] = useState<Barrio>('TODOS');
  const [selectedGenero, setSelectedGenero] = useState<Genero>('TODOS');
  const [selectedCache, setSelectedCache] = useState<CacheRange>('CUALQUIERA');
  const [selectedVentana, setSelectedVentana] = useState<Ventana>('Próximos 14 días');
  const [sortOption, setSortOption] = useState<SortOption>('Fecha más cercana');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const activeGigs = useMemo(() => gigs.filter(gig => gigIsUpcoming(gig, now)), [gigs, now]);
  const ITEMS_PER_PAGE = 5;

  const barrios: Barrio[] = [
    'TODOS',
    'MALASAÑA',
    'LAVAPIÉS',
    'CENTRO / HUERTAS',
    'LA LATINA',
    'SALAMANCA',
    'CHAMBERÍ'
  ];

  // Filtering logic
  const filteredGigs = useMemo(() => {
    return activeGigs.filter((gig) => {
      if (!gigMatchesWindow(gig, selectedVentana, now)) return false;
      // Barrio filter
      if (selectedBarrio !== 'TODOS' && gig.barrioCategory !== selectedBarrio) {
        return false;
      }

      // Genero filter
      if (selectedGenero === 'VINYL ONLY') {
        if (!gig.isVinylOnly) return false;
      } else if (selectedGenero !== 'TODOS' && gig.generoCategory !== selectedGenero) {
        return false;
      }

      // Cache filter
      if (selectedCache === '150€ - 300€') {
        if (gig.cacheEur < 0 || gig.cacheEur >= 300) return false;
      } else if (selectedCache === '300€ - 600€') {
        if (gig.cacheEur < 300 || gig.cacheEur >= 600) return false;
      } else if (selectedCache === '600€+') {
        if (gig.cacheEur < 600) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matches =
          gig.clubName.toLowerCase().includes(query) ||
          gig.title.toLowerCase().includes(query) ||
          gig.description.toLowerCase().includes(query) ||
          gig.zona.toLowerCase().includes(query) ||
          gig.cabinaRider.toLowerCase().includes(query);
        if (!matches) return false;
      }

      return true;
    });
  }, [activeGigs, selectedBarrio, selectedGenero, selectedCache, selectedVentana, searchQuery, now]);

  // Sorting logic
  const sortedGigs = useMemo(() => {
    return [...filteredGigs].sort((a, b) => {
      if (sortOption === 'Mayor presupuesto') {
        return b.cacheEur - a.cacheEur;
      }
      if (sortOption === 'Más recientes') {
        return (Date.parse((b as DatedGig).createdAt || '') || 0) - (Date.parse((a as DatedGig).createdAt || '') || 0);
      }
      // Default: Fecha más cercana
      return ((a as DatedGig).startsAt || a.fechaFull).localeCompare((b as DatedGig).startsAt || b.fechaFull);
    });
  }, [filteredGigs, sortOption]);

  // Pagination
  const totalPages = Math.ceil(sortedGigs.length / ITEMS_PER_PAGE) || 1;
  const paginatedGigs = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedGigs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedGigs, currentPage]);

  useEffect(() => {
    setCurrentPage(page => Math.min(page, totalPages));
  }, [totalPages]);
  const averageCache = useMemo(() => {
    if (activeGigs.length === 0) return 0;
    return Math.round(activeGigs.reduce((sum, gig) => sum + gig.cacheEur, 0) / activeGigs.length);
  }, [activeGigs]);

  const appliedGigIds = new Set(applications.map((a) => a.gigId));

  return (
    <>
      {/* HERO / TITLE FLYER COLLAGE HEADER */}
      <div className="relative border-4 border-[#EDEAE2] bg-[#181816] p-5 sm:p-8 md:p-10 mb-10 brutal-shadow overflow-hidden">
        {/* Watermark / Background stamp */}
        <div className="absolute -right-12 -top-10 font-['Chivo',sans-serif] font-black text-[120px] sm:text-[180px] leading-none text-white/[0.03] select-none pointer-events-none uppercase tracking-tighter">
          MADRID
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="bg-[#e0222e] text-white font-['Space_Mono',monospace] text-xs px-2.5 py-1 font-bold uppercase tracking-widest border border-black shadow-sm">
                SALAS Y COLECTIVOS · MADRID
              </span>
              <span className="font-['Space_Mono',monospace] text-xs text-[#88867f] uppercase font-bold tracking-widest">
                // CONVOCATORIAS REMUNERADAS
              </span>
              <span className="bg-[#FACC15] text-[#141412] font-['Space_Mono',monospace] text-xs px-2 py-0.5 font-bold uppercase border border-black rotate-[-1deg]">
                {activeGigs.length} FECHAS ANUNCIADAS
              </span>
            </div>

            <h1 className="font-['Chivo',sans-serif] font-black text-4xl sm:text-6xl md:text-7xl uppercase tracking-tighter leading-[0.9] text-[#EDEAE2]">
              RADAR NOCTURNO <br />
              <span className="text-[#e0222e] italic font-extrabold underline decoration-4 decoration-[#EDEAE2]">
                GIGS DISPONIBLES
              </span>{' '}
              EN MADRID
            </h1>

            <p className="font-['Space_Mono',monospace] text-xs sm:text-sm text-[#EDEAE2]/80 mt-5 max-w-2xl leading-relaxed border-l-2 border-[#e0222e] pl-3">
              Compara horarios, cachés y equipo de cabina. Guarda tus favoritos y escucha una base de cada estilo.
            </p>
          </div>

          {/* Brutal Stats Badge / Flight Case Tag */}
          <div className="bg-[#EDEAE2] text-[#141412] p-4 border-2 border-black brutal-shadow self-start lg:self-end shrink-0 grid grid-cols-3 divide-x-2 divide-black min-w-[280px]">
            <div className="px-3 text-center">
              <div className="font-['Chivo',sans-serif] font-black text-3xl leading-none">
                {activeGigs.length}
              </div>
              <div className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase text-[#141412]/70 mt-1">
                Gigs Activos
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-['Chivo',sans-serif] font-black text-3xl leading-none text-[#e0222e]">
                {averageCache}€
              </div>
              <div className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase text-[#141412]/70 mt-1">
                Caché Medio
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-['Chivo',sans-serif] font-black text-3xl leading-none">
                MAD
              </div>
              <div className="font-['Space_Mono',monospace] text-[10px] font-bold uppercase text-[#141412]/70 mt-1">
                Circuito Local
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HIGH-CONTRAST BRUTAL FILTER SECTION */}
      <div className="bg-[#181816] border-2 border-[#EDEAE2] p-4 md:p-6 mb-10 brutal-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-[#32322d] text-xs font-['Space_Mono',monospace] font-bold uppercase text-[#88867f]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#e0222e] text-base">tune</span>
            <span>Filtro de Radar / Matriz de Búsqueda</span>
          </div>

          {/* Quick search input */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Buscar por sala, convocatoria o rider"
              placeholder="Buscar por sala o rider..."
              className="bg-[#10100e] text-[#EDEAE2] border border-[#32322d] px-2.5 py-1 text-xs font-['Space_Mono',monospace] focus:border-[#EDEAE2] outline-none w-full sm:w-48"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[#88867f] hover:text-[#EDEAE2] text-xs font-['Space_Mono',monospace] cursor-pointer"
              >
                LIMPIAR
              </button>
            )}
          </div>
        </div>

        {/* Filter Row 1: Barrio */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="font-['Space_Mono',monospace] text-xs uppercase font-bold text-[#EDEAE2] min-w-[120px] flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[#e0222e]"></span>
            <span>Barrio / Zona:</span>
          </div>

          <div className="flex flex-wrap gap-2" id="barrio-filters">
            {barrios.map((b) => (
              <button
                key={b}
                onClick={() => {
                  setSelectedBarrio(b);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 font-['Space_Mono',monospace] text-xs uppercase font-bold border-2 border-black brutal-shadow-sm transition-all cursor-pointer ${
                  selectedBarrio === b
                    ? 'bg-[#e0222e] text-white -translate-y-0.5'
                    : 'bg-[#EDEAE2] text-[#141412] hover:bg-[#e0222e] hover:text-white'
                }`}
                type="button"
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Row 2: Genero */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-3 border-t border-[#32322d] mb-4">
          <div className="font-['Space_Mono',monospace] text-xs uppercase font-bold text-[#EDEAE2] min-w-[120px] flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[#EDEAE2]"></span>
            <span>Género:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedGenero('TODOS');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border-2 border-black brutal-shadow-sm cursor-pointer ${
                selectedGenero === 'TODOS'
                  ? 'bg-[#e0222e] text-white'
                  : 'bg-[#242420] text-[#EDEAE2] border-[#32322d]'
              }`}
              type="button"
            >
              TODOS
            </button>

            <button
              onClick={() => {
                setSelectedGenero('HOUSE & DEEP');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border cursor-pointer transition-all ${
                selectedGenero === 'HOUSE & DEEP'
                  ? 'bg-[#e0222e] text-white border-black brutal-shadow-sm'
                  : 'bg-[#242420] text-[#EDEAE2] border-[#32322d] hover:border-[#EDEAE2]'
              }`}
              type="button"
            >
              HOUSE &amp; DEEP
            </button>

            <button
              onClick={() => {
                setSelectedGenero('TECHNO');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border cursor-pointer transition-all ${
                selectedGenero === 'TECHNO'
                  ? 'bg-[#e0222e] text-white border-black brutal-shadow-sm'
                  : 'bg-[#242420] text-[#EDEAE2] border-[#32322d] hover:border-[#EDEAE2]'
              }`}
              type="button"
            >
              TECHNO
            </button>

            <button
              onClick={() => {
                setSelectedGenero('DISCO & FUNK');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border cursor-pointer transition-all ${
                selectedGenero === 'DISCO & FUNK'
                  ? 'bg-[#e0222e] text-white border-black brutal-shadow-sm'
                  : 'bg-[#242420] text-[#EDEAE2] border-[#32322d] hover:border-[#EDEAE2]'
              }`}
              type="button"
            >
              DISCO &amp; FUNK
            </button>

            <button
              onClick={() => {
                setSelectedGenero('ELECTRÓNICA / DOWNTEMPO');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border cursor-pointer transition-all ${
                selectedGenero === 'ELECTRÓNICA / DOWNTEMPO'
                  ? 'bg-[#e0222e] text-white border-black brutal-shadow-sm'
                  : 'bg-[#242420] text-[#EDEAE2] border-[#32322d] hover:border-[#EDEAE2]'
              }`}
              type="button"
            >
              ELECTRÓNICA / DOWNTEMPO
            </button>

            <button
              onClick={() => {
                setSelectedGenero('VINYL ONLY');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 font-['Space_Mono',monospace] text-xs uppercase font-bold border-2 border-black brutal-shadow-sm flex items-center gap-1.5 rotate-[-0.5deg] cursor-pointer ${
                selectedGenero === 'VINYL ONLY'
                  ? 'bg-[#e0222e] text-white'
                  : 'bg-[#FACC15] text-[#141412]'
              }`}
              type="button"
            >
              <span className="w-2 h-2 rounded-full bg-black inline-block"></span>
              VINYL ONLY
            </button>
          </div>
        </div>

        {/* Filter Row 3: Presupuesto & Ventana */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#32322d]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-['Space_Mono',monospace] text-xs uppercase font-bold text-[#88867f] min-w-[110px]">
              Caché EUR:
            </span>
            <div className="inline-flex flex-wrap gap-1">
              {(['CUALQUIERA', '150€ - 300€', '300€ - 600€', '600€+'] as const).map((cr) => (
                <button
                  key={cr}
                  aria-pressed={selectedCache === cr}
                  onClick={() => {
                    setSelectedCache(cr);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 font-['Space_Mono',monospace] text-xs font-bold uppercase cursor-pointer border ${
                    selectedCache === cr
                      ? 'bg-[#EDEAE2] text-[#141412] border-black'
                      : 'text-[#88867f] hover:text-[#EDEAE2] bg-[#10100e] border-[#32322d]'
                  }`}
                >
                  {cr === '150€ - 300€' ? 'Menos de 300€' : cr === '300€ - 600€' ? '300€ – <600€' : cr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:justify-end">
            <span className="font-['Space_Mono',monospace] text-xs uppercase font-bold text-[#88867f]">
              Ventana Temporal:
            </span>
            <div className="inline-flex flex-wrap gap-1">
              {(['Próximos 14 días', 'Este Fin de Semana', 'Todo el Mes', 'Todas las fechas'] as const).map((vt) => (
                <button
                  key={vt}
                  aria-pressed={selectedVentana === vt}
                  onClick={() => { setSelectedVentana(vt); setCurrentPage(1); }}
                  className={`px-2.5 py-1 font-['Space_Mono',monospace] text-xs font-bold uppercase cursor-pointer border ${
                    selectedVentana === vt
                      ? 'bg-[#e0222e] text-white border-black'
                      : 'text-[#88867f] hover:text-[#EDEAE2] bg-[#10100e] border-[#32322d]'
                  }`}
                >
                  {vt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN POSTER LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* GIGS TICKET STACK FEED (Col 8) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Feed Subheader */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#EDEAE2]">
            <div className="flex items-center gap-3">
              <span className="font-['Chivo',sans-serif] font-black text-2xl uppercase tracking-tight text-[#EDEAE2]">
                {sortedGigs.length} CONVOCATORIAS ACTIVAS
              </span>
              <span className="px-2 py-0.5 bg-[#e0222e] text-white font-['Space_Mono',monospace] text-[10px] font-bold uppercase tracking-wider">
                Madrid Centro &amp; Periferia
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label className="font-['Space_Mono',monospace] text-xs uppercase text-[#88867f]" htmlFor="sort-select">
                Orden:
              </label>
              <select
                id="sort-select"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="bg-[#181816] border-2 border-[#EDEAE2] font-['Space_Mono',monospace] text-xs uppercase text-[#EDEAE2] px-2 py-1 focus:outline-none cursor-pointer"
              >
                <option value="Fecha más cercana">Fecha más cercana</option>
                <option value="Mayor presupuesto">Mayor presupuesto</option>
                <option value="Más recientes">Más recientes</option>
              </select>
            </div>
          </div>

          {/* Ticket Cards Stack */}
          {paginatedGigs.length === 0 ? (
            <div className="bg-[#181816] border-2 border-[#32322d] p-8 text-center text-[#88867f] font-['Space_Mono',monospace] text-sm">
              No se han encontrado convocatorias con los filtros seleccionados. Prueba a cambiar el barrio o el género.
            </div>
          ) : (
            paginatedGigs.map((gig) => (
              <GigCard
                key={gig.id}
                gig={gig}
                onApply={onApplyGig}
                onPreviewSound={onPreviewSound}
                hasApplied={appliedGigIds.has(gig.id)}
              />
            ))
          )}

          {/* BRUTALIST PAGINATION */}
          <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t-2 border-[#32322d]">
            <span className="font-['Space_Mono',monospace] text-xs uppercase text-[#88867f] font-bold">
              Mostrando {paginatedGigs.length} de {sortedGigs.length} fechas publicadas
            </span>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 380, behavior: 'smooth' });
                    }}
                    className={`w-10 h-10 border-2 font-['Space_Mono',monospace] text-xs font-black transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? 'border-black bg-[#e0222e] text-white brutal-shadow-sm'
                        : 'border-[#32322d] bg-[#181816] text-[#EDEAE2] hover:border-[#EDEAE2]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              {totalPages > 3 && (
                <span className="px-2 text-[#88867f] font-['Space_Mono',monospace] font-bold">
                  ...
                </span>
              )}

              {currentPage < totalPages && (
                <button
                  onClick={() => {
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                    window.scrollTo({ top: 380, behavior: 'smooth' });
                  }}
                  className="px-4 h-10 border-2 border-[#32322d] bg-[#181816] text-[#EDEAE2] hover:border-[#EDEAE2] font-['Space_Mono',monospace] text-xs font-bold uppercase cursor-pointer"
                >
                  Siguiente
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 border-4 border-black bg-[#EDEAE2] text-[#141412] p-6 brutal-shadow">
          <h2 className="text-2xl font-black uppercase">Tu selección · {applications.length}</h2>
          {applications.length === 0 && <p className="mt-4">Prueba los filtros y guarda los sets que te interesan. Las salas y los eventos de esta demo son ficticios.</p>}
          {gigs.filter(g => appliedGigIds.has(g.id)).map(g =>
            <div key={g.id} className="border-t border-black mt-4 pt-4">
              <strong>{g.clubName} · {g.cacheEur} €</strong>
              <p>{g.fechaDia} {g.fechaMes} · {g.horario}</p>
              <button className="mt-2 font-bold underline cursor-pointer" onClick={() => onApplyGig(g)}>Quitar de la selección</button>
            </div>
          )}
          <p className="mt-5 text-xs">La selección se borra al recargar la página. No se envía ninguna candidatura.</p>
        </aside>
      </div>
    </>
  )
}
