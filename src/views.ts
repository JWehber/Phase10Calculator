const nav = (action: string, name: string, right = 'rules') => `<header>
  <button class="round" data-act="${action}" aria-label="${action === 'home' ? 'Startseite' : 'Zurück'}">${icon(action === 'home' ? 'House' : 'ArrowLeft')}</button>
  <h1>${name}</h1>
  <button class="round" data-act="${right}" aria-label="${right === 'rules' ? 'Spielregeln' : 'Spielübersicht'}">${icon(right === 'rules' ? 'BookOpen' : 'X')}</button>
</header>`
export function home({ game, setup }: Session) {
  const end = game && standings(game).winner !== undefined
  return `<div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="home">
    <div class="identity">
      <img src="./cards.svg" width="800" height="533" alt="" class="hero">
      <h1>PHASE 10<span>Calculator</span></h1>
    </div>
    <div class="facts">${icon('Users', 19)} 2–6 Spieler <i></i> ${icon('Trophy', 18)} 10 Phasen</div>
    <div class="homeButtons">
      ${game ? `<button class="primary" data-act="resume">${icon(end ? 'Trophy' : 'Play')} ${end ? 'Ergebnis ansehen' : 'Spiel fortsetzen'}</button>` : ''}
      <button class="${game ? 'secondary' : 'primary'}" data-act="new">${icon('Plus', 24)} ${setup?.some(Boolean) ? 'Spiel vorbereiten' : 'Neues Spiel'}</button>
      <button class="${game ? 'plain' : 'secondary'}" data-act="rules">${icon('BookOpen')} Spielregeln</button>
    </div>
    <button class="install plain" data-act="install">${icon('Smartphone', 17)} App installieren</button>
    </div>`
}
export function setupView(names: string[]) {
  return `${nav('back', 'Neues Spiel')}
  <section class="setup"><h2>Wer spielt mit?</h2>
  <p>Trage euch in Sitzreihenfolge ein. Die erste Person gibt die Karten.</p>
  <form id="names">
    ${names
      .map(
        (name, i) => `<div class="nameRow">
      <span class="number">${i + 1}</span>
      <input autocomplete="off" enterkeyhint="${i === names.length - 1 ? 'done' : 'next'}" maxlength="24" data-index="${i}" placeholder="Spieler ${i + 1}" aria-label="Spieler ${i + 1}" value="${esc(name)}">
      <button type="button" class="mini" aria-label="Platz ${i + 1} nach oben" data-act="up:${i}" ${!i ? 'disabled' : ''}>${icon('ArrowUp', 18)}</button>
      <button type="button" class="mini" aria-label="Platz ${i + 1} nach unten" data-act="down:${i}" ${i === names.length - 1 ? 'disabled' : ''}>${icon('ArrowDown', 18)}</button>
      ${names.length > 2 ? `<button type="button" class="mini remove" aria-label="Platz ${i + 1} entfernen" data-act="remove:${i}">${icon('X', 19)}</button>` : ''}
    </div>`,
      )
      .join('')}
    ${names.length < 6 ? `<button type="button" class="add" data-act="add">${icon('UserPlus')} Spieler hinzufügen</button>` : ''}
    <div class="dock"><button class="primary" type="submit">Spiel starten ${icon('ArrowRight')}</button></div>
  </form></section>`
}

import { icon, esc } from './ui.ts'
import {
  phases,
  standings,
  points,
  problem,
  cards,
  values,
  limit,
  count,
  type Game,
  type Session,
  type Entry,
} from './game.ts'
const name = (g: Game, i: number) => esc(g.names[i])
export function board(g: Game) {
  const { phase, total, tied, winner } = standings(g)
  const over = winner !== undefined
  const error = problem(g)
  return (
    nav('home', 'PHASE 10') +
    (over
      ? `<section class="victory">${icon('Trophy', 46)}<div class="kicker">Spielende</div><h2>${name(g, winner)} gewinnt!</h2></section>`
      : tied.length
        ? `<h2>Stechen</h2><p>Nur die Markierten wiederholen Phase 10. Tippe auf die Person, die sie zuerst auslegt.</p>`
        : `<div class="meta"><h2>Runde ${g.rounds.length + 1}</h2><button class="plain" data-act="edit">${icon('Users', 18)} Namen</button></div>
 <p><b>${name(g, g.rounds.length % g.names.length)}</b> gibt. Tippe am Rundenende auf jeden Namen.</p>`) +
    `<div class="list">${g.names
      .map((_, i) => {
        const p = phase[i],
          e = g.draft[i],
          active = tied.length ? tied.includes(i) : !!e
        const tag = e
          ? !points(e)
            ? 'Alle abgelegt'
            : e.done
              ? 'Ausgelegt'
              : 'Wiederholen'
          : ''
        const body = `<span class="badge">${p > 10 ? '✓' : p}</span><span class="person">${name(g, i)}<small>${phases[p - 1] ?? 'Phase 10 geschafft'}</small>${e ? `<small class="tag">${tag} · +${points(e)}</small>` : ''}</span><span class="score">${total[i]}<small>Punkte</small></span>`
        return over || (tied.length && !active)
          ? `<div class="row ${winner === i ? 'gold' : ''}">${body}</div>`
          : `<button class="row ${active ? 'gold' : ''}" data-act="${tied.length ? 'win' : 'entry'}:${i}">${body}${icon('ChevronRight', 18)}</button>`
      })
      .join('')}</div>
 <div class="dock">${over ? '<button class="primary" data-act="again">Revanche</button>' : tied.length ? '' : `<p class="hint">${error || 'Alle Ergebnisse eingetragen'}</p><button class="primary" data-act="finish" ${error ? 'disabled' : ''}>Runde abschließen ${icon('Check')}</button>`}
 <div class="actions"><button class="plain" data-act="history">${icon('History', 18)} Verlauf</button><button class="plain" data-act="undo" ${g.rounds.length ? '' : 'disabled'}>${icon('RotateCcw', 18)} Rückgängig</button></div></div>`
  )
}
export function entry(g: Game, i: number, e: Entry, out: boolean) {
  const p = standings(g).phase[i],
    n = count(e),
    max = limit(p, e.done)
  return (
    nav('board', name(g, i), 'board') +
    `<section class="paper">
 <h2>Phase ${p}</h2><p>${phases[p - 1]}</p>
 <button class="choice" aria-pressed="${e.done}" data-act="done">${icon('Check')} Phase ausgelegt</button>
 <button class="choice" aria-pressed="${out}" data-act="out">${icon('Trophy')} Alle Karten abgelegt</button>
 <div class="meta"><h3>Restkarten</h3>${n} / ${max}</div>
 ${cards.map((label, j) => `<div class="counter"><b>${label}<small>${values[j]} Punkte</small></b><button aria-label="${label} weniger" data-act="minus:${j}" ${!e.counts[j] ? 'disabled' : ''}>−</button>${e.counts[j]}<button aria-label="${label} mehr" data-act="plus:${j}" ${n >= max || e.counts[j] >= [72, 24, 4, 8][j] ? 'disabled' : ''}>+</button></div>`).join('')}
 <div class="meta"><h3>Rundenpunkte</h3><h2>${points(e)}</h2></div></section>
 <div class="dock"><p class="hint">${n > max ? 'Nach dem Auslegen bleiben höchstens ' + max + ' Karten.' : !n && !out ? 'Restkarten zählen oder „Alle Karten abgelegt“ wählen.' : out ? 'Keine Restkarten · 0 Punkte' : e.done ? 'Phase geschafft' : 'Phase wiederholen'}</p>
 <button class="primary" data-act="save" ${n > max || (!n && !out) ? 'disabled' : ''}>Übernehmen ${icon('Check')}</button></div>`
  )
}
export function historyView(g: Game) {
  const { history, total } = standings(g)
  return (
    nav('board', 'Verlauf') +
    `<p>Phase / Rundenpunkte · ✓ bedeutet ausgelegt.</p><div class="paper scroll"><table><thead><tr><th>Runde</th>${g.names.map((n) => '<th>' + esc(n) + '</th>').join('')}</tr></thead><tbody>
 ${g.rounds.map((r, k) => `<tr><th>${k + 1}</th>${r.map((e, i) => `<td>${history[k][i]}${e.done ? '✓' : ''} / ${points(e)}</td>`).join('')}</tr>`).join('')}
 <tr><th>Gesamt</th>${total.map((t) => '<th>' + t + '</th>').join('')}</tr></tbody></table></div>` +
    (g.playoff === undefined
      ? ''
      : '<p>Stechen gewonnen von ' + name(g, g.playoff) + '</p>')
  )
}
export const rules = `<p>Für 2–6 Personen mit dem klassischen Kartenspiel. Jede Person erhält zehn Karten. Links vom Geber geht es los. Ziehe eine Karte und wirf zum Schluss eine ab.</p>
<h3>Die zehn Phasen</h3><ol>${phases.map((p) => '<li>' + p + '</li>').join('')}</ol>
<p>Bei Paaren, Drillingen, Vierlingen und Fünflingen zählt dieselbe Zahl. Folgen brauchen lückenlos aufsteigende Zahlen. Farben zählen nur in Phase 8.</p>
<p>Lege höchstens eine Phase pro Runde vollständig aus. Joker ersetzen Karten, mindestens eine Zahlenkarte muss dabei sein. Danach darfst du bei dir und anderen passend anlegen.</p>
<h3>Rundenende</h3><p>Sobald eine Person keine Karten mehr hat, bekommt sie 0 Punkte. Alle anderen zählen nur ihre Handkarten. Wer ausgelegt hat, rückt eine Phase weiter. Alle übrigen wiederholen ihre Phase.</p>
${cards.map((c, j) => `<div class="meta"><b>${c}</b>${values[j]} Punkte</div>`).join('')}
<h3>Spielende</h3><p>Wer Phase 10 schafft, gewinnt am Rundenende. Bei mehreren entscheidet die niedrigste Gesamtpunktzahl unter ihnen. Bei Gleichstand spielen nur die Gleichbesten erneut Phase 10. Wer sie zuerst auslegt, gewinnt.</p>
<a href="https://service.mattel.com/instruction-sheets/files/FFY05%20Phase%2010%20%5BEnglish_French_German_Italian_Dutch%5D%20%5B5LD%5D.PDF" target="_blank" rel="noopener">Mattel-Anleitung mit deutschem Abschnitt (PDF)</a>`
