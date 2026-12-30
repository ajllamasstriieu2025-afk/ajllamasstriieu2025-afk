import {test} from 'node:test'
import assert from 'node:assert/strict'
import {renderToStaticMarkup} from 'react-dom/server'
import App from '../src/App'
import {sampleGigs} from '../src/listings'
import {gigMatchesWindow, gigIsUpcoming} from '../src/components/RadarView'
import {madridDateKey} from '../src/utils/time'

const now = new Date('2026-12-31T23:10:00Z') // Friday, past midnight locally
const slot = sampleGigs(now)[0]

test('A late UTC instant belongs to the next Madrid date', () => {
  assert.equal(madridDateKey(now), '2027-01-01')
  assert.equal(madridDateKey(new Date('2027-06-30T22:30Z')), '2027-07-01')
})
test('Friday through Sunday stays in the same weekend', () => {
  const matches = (fechaFull: string) => gigMatchesWindow({...slot, fechaFull}, 'Este Fin de Semana', now)
  assert.equal(matches('2027-01-03'), true)
  assert.equal(matches('2027-01-04'), false)
})
test('The 14-day filter counts today once', () => {
  const inside = (fechaFull: string) => gigMatchesWindow({...slot, fechaFull}, 'Próximos 14 días', now)
  assert.equal(inside('2027-01-14'), true)
  assert.equal(inside('2027-01-15'), false)
})
test('Closed and expired gigs stay hidden', () => {
  assert.equal(gigIsUpcoming({...slot, status:'closed'}, now), false)
  assert.equal(gigIsUpcoming({...slot, startsAt: now.toISOString()}, now), false)
})
test('The demo renders actual tickets and a save action without a backend', () => {
  const html = renderToStaticMarkup(<App/>)
  assert.match(html, /Lado B/)
  assert.match(html, /GUARDAR/)
  assert.match(html, /350€/u)
})
test('The README walkthrough finds Doble Fondo', () => {
  const vinyl = sampleGigs(now).filter(g => g.isVinylOnly)
  assert.equal(vinyl.length, 2)
  const matches = vinyl.filter(g => g.cacheEur >= 300 && g.cacheEur < 600)
  assert.deepEqual(matches.map(g => g.clubName), ['Doble Fondo'])
})
