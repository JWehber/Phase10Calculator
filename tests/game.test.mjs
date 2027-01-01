import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,
  finish,
  undo,
  standings,
  points,
  problem,
  limit,
} from '../src/game.ts'
const out = { done: true, counts: [0, 0, 0, 0] }
const other = { done: true, counts: [1, 0, 0, 0] }
const missed = { done: false, counts: [1, 1, 1, 1] }
test('Restkarten und Phasengrößen', () => {
  assert.equal(points(missed), 55)
  assert.deepEqual(
    Array.from({ length: 10 }, (_, i) => limit(i + 1, true)),
    [4, 3, 2, 3, 2, 1, 2, 3, 3, 2],
  )
})
test('Nur ausgelegte Phasen zählen, Rückgängig öffnet die Runde', () => {
  const g = newGame(['A', 'B', 'C'])
  g.draft = [out, other, missed]
  finish(g)
  assert.deepEqual(standings(g).phase, [2, 2, 1])
  assert.deepEqual(standings(g).total, [0, 5, 55])
  undo(g)
  assert.deepEqual(g.draft, [out, other, missed])
  assert.deepEqual(standings(g).phase, [1, 1, 1])
})
test('Unvollständige und widersprüchliche Ergebnisse ablehnen', () => {
  const g = newGame(['A', 'B'])
  for (const r of [
    [null, out],
    [out, out],
    [other, other],
    [out, { done: true, counts: [5, 0, 0, 0] }],
  ]) {
    g.draft = r
    assert.ok(problem(g))
    assert.throws(() => finish(g))
  }
})
test('Phase 10 schlägt geringere Punkte bei früherer Phase', () => {
  const g = newGame(['A', 'B'])
  for (let i = 0; i < 10; i++) {
    g.draft = i ? [other, out] : [out, { ...other, done: false }]
    finish(g)
  }
  assert.equal(standings(g).winner, 0)
})
test('Bei mehreren Abschlüssen zählt die niedrigste Summe', () => {
  const g = newGame(['A', 'B'])
  for (let i = 0; i < 10; i++) {
    g.draft = [other, out]
    finish(g)
  }
  assert.equal(standings(g).winner, 1)
})
test('Nur Gleichbeste im Stechen', () => {
  const g = newGame(['A', 'B', 'C'])
  for (let i = 0; i < 10; i++) {
    g.draft = i % 2 ? [other, out, other] : [out, other, other]
    finish(g)
  }
  assert.deepEqual(standings(g).tied, [0, 1])
  assert.equal(standings(g).winner, undefined)
  g.playoff = 0
  assert.equal(standings(g).winner, 0)
  undo(g)
  assert.equal(standings(g).winner, undefined)
})
