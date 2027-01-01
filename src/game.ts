export const phases = [
  'Zwei Drillinge',
  'Drilling + Viererfolge',
  'Vierling + Viererfolge',
  'Siebenerfolge',
  'Achterfolge',
  'Neunerfolge',
  'Zwei Vierlinge',
  '7 Karten einer Farbe',
  'Fünfling + Paar',
  'Fünfling + Drilling',
]
const sizes = [6, 7, 8, 7, 8, 9, 8, 7, 7, 8]
export const cards = ['1–9', '10–12', 'Aussetzen', 'Joker']
export const values = [5, 10, 15, 25]
export type Entry = { done: boolean; counts: number[] }
export type Game = {
  names: string[]
  rounds: Entry[][]
  draft: (Entry | null)[]
  playoff?: number
}
export type Session = { game?: Game; setup?: string[] }
export const empty = (): Entry => ({ done: false, counts: [0, 0, 0, 0] })
export const newGame = (names: string[]): Game => ({
  names: names.map((n) => n.trim()),
  rounds: [],
  draft: names.map(() => null),
})
export const points = (e: Entry) =>
  e.counts.reduce((s, n, i) => s + n * values[i], 0)
export const count = (e: Entry) => e.counts.reduce((s, n) => s + n, 0)
export const limit = (phase: number, done: boolean) =>
  done ? 10 - sizes[phase - 1] : 10
export function standings(g: Game) {
  const phase = g.names.map(() => 1),
    total = g.names.map(() => 0)
  const history = g.rounds.map((round) => {
    const before = phase.slice()
    round.forEach((e, i) => {
      total[i] += points(e)
      if (e.done) phase[i]++
    })
    return before
  })
  const finishers = phase.flatMap((p, i) => (p === 11 ? [i] : []))
  const min = Math.min(...finishers.map((i) => total[i]))
  const tied = finishers.filter((i) => total[i] === min)
  const winner = tied.length === 1 ? tied[0] : g.playoff
  return { phase, total, history, tied, winner }
}
export function problem(g: Game) {
  const { phase, tied } = standings(g)
  if (tied.length) return 'Die regulären Runden sind beendet.'
  const out = g.draft.filter((e) => e && count(e) === 0)
  if (out.length > 1) return 'Nur eine Person kann die Runde beenden.'
  if (g.draft.some((e) => !e)) return 'Bitte für alle das Ergebnis eintragen.'
  if (out.length !== 1 || !out[0]?.done) return 'Wer hat alle Karten abgelegt?'
  for (const [i, e] of g.draft.entries()) {
    if (e && count(e) > limit(phase[i], e.done)) return 'Zu viele Handkarten.'
  }
  for (const [j, max] of [72, 24, 4, 8].entries()) {
    if (g.draft.reduce((s, e) => s + e!.counts[j], 0) > max)
      return 'Zu viele Karten (' + cards[j] + '). Bitte prüft die Eingaben.'
  }
  return ''
}
export function finish(g: Game) {
  if (problem(g)) throw Error(problem(g))
  g.rounds.push(g.draft as Entry[])
  g.draft = g.names.map(() => null)
}
export function undo(g: Game) {
  if (g.playoff !== undefined) delete g.playoff
  else if (g.rounds.length) g.draft = g.rounds.pop()!
}
