import '@fontsource/lilita-one/latin-400.css'
import './style.css'
import { empty, newGame, finish, undo, count, type Session } from './game.ts'
import { home, setupView, board, entry, historyView, rules } from './views.ts'
import { icon, esc } from './ui.ts'
const app = document.querySelector<HTMLElement>('#app')!
const modal = document.querySelector('dialog')!
const key = 'phase10:v1'
let state: Session = {}
function warn() {
  document.querySelector('#warning')!.textContent =
    'Speichern nicht möglich. Bitte diese Seite geöffnet lassen.'
}
try {
  state = JSON.parse(localStorage.getItem(key) || '{}')
} catch {
  warn()
}
function store() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    warn()
  }
}
type Page = 'home' | 'setup' | 'board' | 'entry' | 'history'
let page: Page = 'home',
  index = 0,
  draft = empty(),
  out = false
function render(next = page) {
  const g = state.game!
  app.className = next === 'home' ? 'landing' : 'screen ' + next
  app.innerHTML =
    next === 'home'
      ? home(state)
      : next === 'setup'
        ? setupView(state.setup!)
        : next === 'board'
          ? board(g)
          : next === 'entry'
            ? entry(g, index, draft, out)
            : historyView(g)
  if (page !== next) window.scrollTo(0, 0)
  page = next
}
function show(title: string, html: string, label = '', action?: () => void) {
  modal.innerHTML = `<header><h2 id="modalTitle">${title}</h2><button class="mini" data-act="close" aria-label="Schließen">${icon('X')}</button></header>${html}
 ${action ? `<button class="primary" id="confirm">${label}</button><button class="plain" data-act="close">Abbrechen</button>` : ''}`
  if (action)
    modal.querySelector('#confirm')!.addEventListener('click', () => {
      modal.close()
      action()
    })
  modal.showModal()
  modal.scrollTop = 0
}
function start(names: string[]) {
  const go = () => {
    state = { game: newGame(names) }
    store()
    render('board')
  }
  if (state.game)
    show(
      'Neue Partie?',
      '<p>Der bisherige Spielstand wird ersetzt.</p>',
      'Spiel starten',
      go,
    )
  else go()
}
app.addEventListener('input', (ev) => {
  const el = ev.target as HTMLInputElement
  if (el.dataset.index !== undefined) {
    state.setup![+el.dataset.index] = el.value
    el.setCustomValidity('')
    store()
  }
})
const focusName = (i: number) => app.querySelectorAll('input')[i]?.focus()
app.addEventListener('keydown', (ev) => {
  const el = ev.target as HTMLInputElement
  if (
    ev.key === 'Enter' &&
    el.dataset.index !== undefined &&
    +el.dataset.index < state.setup!.length - 1
  ) {
    ev.preventDefault()
    focusName(+el.dataset.index + 1)
  }
})
app.addEventListener('submit', (ev) => {
  ev.preventDefault()
  const names = state.setup!
  const i = names.findIndex((n) => !n.trim())
  if (i >= 0) {
    const input = app.querySelectorAll('input')[i]
    input.setCustomValidity('Bitte einen Namen eingeben.')
    input.reportValidity()
    return
  }
  start(names)
})
document.addEventListener('click', (ev) => {
  const btn = (ev.target as Element).closest<HTMLButtonElement>(
    'button[data-act]',
  )
  if (!btn || btn.disabled) return
  const [action, arg] = btn.dataset.act!.split(':'),
    i = Number(arg)
  const g = state.game!,
    names = state.setup!
  switch (action) {
    case 'close':
      return modal.close()
    case 'rules':
      return show('Spielregeln', rules)
    case 'install':
      return show(
        'App installieren',
        '<p>Auf dem iPhone in Safari „Teilen“ und „Zum Home-Bildschirm“ wählen. Auf Android im Chrome-Menü „Zum Startbildschirm hinzufügen“ wählen.</p><p>Einmal online öffnen. Der Spielstand bleibt lokal in diesem Browser oder der installierten App.</p>',
      )
    case 'new':
      state.setup ??= ['', '']
      store()
      render('setup')
      return focusName(0)
    case 'back':
    case 'home':
      return render('home')
    case 'resume':
    case 'board':
      return render('board')
    case 'add':
      names.push('')
      store()
      render()
      return focusName(names.length - 1)
    case 'remove':
      names.splice(i, 1)
      break
    case 'up':
    case 'down': {
      const j = i + (action === 'up' ? -1 : 1)
      ;[names[i], names[j]] = [names[j], names[i]]
      break
    }
    case 'edit':
      return show(
        'Namen ändern',
        g.names
          .map(
            (n, k) =>
              `<label class="nameRow">${k + 1}<input maxlength="24" value="${esc(n)}"></label>`,
          )
          .join(''),
        'Speichern',
        () => {
          modal
            .querySelectorAll('input')
            .forEach((el, k) => (g.names[k] = el.value.trim() || g.names[k]))
          store()
          render()
        },
      )
    case 'again':
      return start(g.names)
    case 'entry':
      index = i
      draft = structuredClone(g.draft[i] ?? empty())
      out = draft.done && !count(draft)
      return render('entry')
    case 'done':
      draft.done = !draft.done
      out = false
      break
    case 'out':
      out = !out
      draft = empty()
      draft.done = out
      break
    case 'plus':
      draft.counts[i]++
      out = false
      break
    case 'minus':
      draft.counts[i]--
      break
    case 'save':
      g.draft[index] = draft
      store()
      return render('board')
    case 'finish':
      finish(g)
      window.scrollTo(0, 0)
      break
    case 'history':
      return render('history')
    case 'undo':
      return show(
        'Rückgängig?',
        g.playoff !== undefined
          ? '<p>Ergebnis des Stechens löschen?</p>'
          : '<p>Die vorige Runde wird wieder zur Bearbeitung geöffnet. Aktuelle Eingaben werden ersetzt.</p>',
        'Rückgängig',
        () => {
          undo(g)
          store()
          render()
        },
      )
    case 'win':
      return show(
        'Stechen',
        `<p>Hat ${esc(g.names[i])} Phase 10 zuerst ausgelegt?</p>`,
        'Sieg bestätigen',
        () => {
          g.playoff = i
          store()
          render()
        },
      )
  }
  store()
  render()
})
render()
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    document.querySelector('#warning')!.textContent =
      'Offlinebetrieb ist in diesem Browser nicht verfügbar.'
  })
}
