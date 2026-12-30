export type Barrio =
  | 'TODOS'
  | 'MALASAÑA'
  | 'LAVAPIÉS'
  | 'CENTRO / HUERTAS'
  | 'LA LATINA'
  | 'SALAMANCA'
  | 'CHAMBERÍ';

export type Genero =
  | 'TODOS'
  | 'HOUSE & DEEP'
  | 'TECHNO'
  | 'DISCO & FUNK'
  | 'ELECTRÓNICA / DOWNTEMPO'
  | 'VINYL ONLY';

export type CacheRange = 'CUALQUIERA' | '150€ - 300€' | '300€ - 600€' | '600€+';
export type Ventana = 'Próximos 14 días' | 'Este Fin de Semana' | 'Todo el Mes' | 'Todas las fechas';
export type SortOption = 'Fecha más cercana' | 'Mayor presupuesto' | 'Más recientes';

export interface Gig {
  id: string;
  promoterId?: string;
  startsAt?: string;
  createdAt?: string;
  status?: 'open' | 'closed';
  ref: string;
  clubName: string;
  zona: string;
  barrioCategory: Barrio;
  address: string;
  badge?: string;
  badgeStyle?: 'rookie' | 'vinyl' | 'urgent' | 'sunset' | 'special';
  title: string;
  description: string;
  horario: string;
  duracionHoras: number;
  soundSystem: string;
  soundSystemLabel?: string;
  cabinaRider: string;
  cabinaRiderLabel?: string;
  postuladosCount: number;
  cierreInfo: string;
  fechaDia: string;
  fechaMes: string;
  fechaFull: string;
  cacheEur: number;
  cacheBadge: string;
  generoCategory: Genero;
  isVinylOnly?: boolean;
  isUrgent?: boolean;
  urgentText?: string;
  topRibbonText?: string;
  topRibbonBadge?: string;
  topRibbonIcon?: string;
  borderTheme?: 'default' | 'urgent-red' | 'vinyl-red';
  promoterContact?: string;
  sampleAudioGenre?: string;
}
