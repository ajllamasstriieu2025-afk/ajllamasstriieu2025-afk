import type { Barrio, Genero, Gig } from './types'
import { madridDateKey } from './utils/time'

type Slot = [string, Barrio, Genero, string, number, number, string, string]
const slots: Slot[] = [
  ['Lado B', 'MALASAÑA', 'HOUSE & DEEP', 'Apertura de sala', 350, 22, '2 × CDJ-3000 · DJM-A9', 'deep'],
  ['Patio Sur', 'LAVAPIÉS', 'DISCO & FUNK', 'Sesión de tarde', 240, 18, '2 × Technics 1210 · Xone 92', 'disco'],
  ['Nave Cero', 'LA LATINA', 'TECHNO', 'Cierre en la nave', 600, 1, '3 × CDJ-3000 · Xone 96', 'techno'],
  ['Doble Fondo', 'CHAMBERÍ', 'HOUSE & DEEP', 'Vinilos en el sótano', 300, 20, '2 × Technics 1210 · DJM-900', 'deep'],
  ['Sala Sal', 'CENTRO / HUERTAS', 'DISCO & FUNK', 'Disco de medianoche', 450, 0, '2 × CDJ-2000 · DJM-900', 'disco'],
  ['Estación 8', 'SALAMANCA', 'TECHNO', 'Sesión principal', 720, 2, '3 × CDJ-3000 · DJM-A9', 'techno'],
]
const clock = (hour: number) => String(hour % 24).padStart(2, '0') + ':00'

export function sampleGigs(now: Date): Gig[] {
  const today = new Date(madridDateKey(now) + 'T12:00:00Z')
  return slots.map(([clubName, barrioCategory, generoCategory, title, cacheEur, hour, cabinaRider, sampleAudioGenre], i) => {
    // Date-only listings use local calendar days, even at the daylight saving boundary.
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() + 1 + 2 * i)
    const isVinylOnly = cabinaRider.includes('Technics')
    return {
      id: String(i), createdAt: new Date(today.getTime() - (i * 7 % 5) * 3600000).toISOString(),
      ref: 'DEMO-0' + (i+1), title, clubName, barrioCategory, generoCategory,
      zona: barrioCategory, address: 'Madrid', description: generoCategory,
      horario: clock(hour) + ' – ' + clock(hour + 2), duracionHoras: 2,
      soundSystem: 'PA estéreo', cabinaRider, postuladosCount: 3 + i,
      cierreInfo: 'Ejemplo', fechaDia: String(date.getUTCDate()).padStart(2, '0'),
      fechaMes: date.toLocaleString('es-ES', { timeZone:'UTC', month:'long' }).toUpperCase(),
      fechaFull: madridDateKey(date), cacheEur, cacheBadge: 'POR SESIÓN',
      isVinylOnly, sampleAudioGenre, badge: isVinylOnly ? 'Solo vinilo' : undefined
    }
  })
}
