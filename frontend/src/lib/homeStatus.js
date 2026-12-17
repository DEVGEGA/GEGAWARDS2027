import { lastDay, longDate } from './dates.js'
import { ROUTES } from './routes.js'

const isOpen = (phase) => phase?.state === 'open'
const isClosed = (phase) => phase?.state === 'closed'

// Which stage the site is in. Between windows (for example 16 March) the most
// recent stage stays, so the page never shows a wrong or empty message.
export function currentStage(phases) {
  if (!phases) return 'before'
  const p = Object.fromEntries(phases.map((phase) => [phase.key, phase]))
  if (isOpen(p.results)) return 'results'
  if (isOpen(p.audit)) return 'audit'
  if (isOpen(p.voting)) return 'voting'
  if (isClosed(p.voting)) return 'audit'
  if (isOpen(p.jury)) return 'jury'
  if (isClosed(p.jury)) return 'jury'
  if (isOpen(p.screening)) return 'screening'
  if (isClosed(p.screening)) return 'screening'
  if (isOpen(p.nominations)) return 'nominations'
  if (isClosed(p.nominations)) return 'screening'
  return 'before'
}

// The Home status line and buttons for each stage (copy deck, Home).
export function homeStatus(phases) {
  if (!phases) return { stage: 'before', line: '', actions: [] }
  const p = Object.fromEntries(phases.map((phase) => [phase.key, phase]))
  const stage = currentStage(phases)
  const how = { label: 'How winners are chosen', to: ROUTES.howWinnersAreChosen }

  switch (stage) {
    case 'nominations':
      return {
        stage,
        line: `Nominations are open until ${longDate(lastDay(p.nominations.closes_at))}. There is no entry fee.`,
        actions: [{ label: 'Nominate someone', to: ROUTES.nominate, kind: 'primary' }, { ...how, kind: 'link' }],
      }
    case 'screening':
      return {
        stage,
        line: `Nominations are closed. Finalists will be announced on ${longDate(p.voting.opens_at)}.`,
        actions: [{ ...how, kind: 'secondary' }],
      }
    case 'jury':
      return {
        stage,
        line: `Nominations are closed. Finalists will be announced on ${longDate(p.voting.opens_at)}.`,
        actions: [{ ...how, kind: 'secondary' }],
      }
    case 'voting':
      return {
        stage,
        line: `The finalists are announced. Voting is open until ${longDate(lastDay(p.voting.closes_at))}.`,
        actions: [
          { label: 'Vote now', to: ROUTES.vote, kind: 'primary' },
          { label: 'Meet the finalists', to: ROUTES.nominees, kind: 'link' },
        ],
      }
    case 'audit':
      return {
        stage,
        line: 'Voting is closed. The results are being audited and sealed.',
        actions: [{ ...how, kind: 'secondary' }],
      }
    case 'results':
      return {
        stage,
        line: 'The winners of GEGA 2027.',
        actions: [{ label: 'See the winners', to: ROUTES.results, kind: 'primary' }],
      }
    default:
      return {
        stage: 'before',
        line: `Nominations open on ${longDate(p.nominations.opens_at)}.`,
        actions: [
          { ...how, kind: 'secondary' },
          { label: 'Read the FAQ', to: ROUTES.faq, kind: 'link' },
        ],
      }
  }
}

// The button in the top bar changes with the phase (copy deck, global).
export function menuAction(stage) {
  if (stage === 'nominations') return { label: 'Nominate', to: ROUTES.nominate }
  if (stage === 'voting') return { label: 'Vote now', to: ROUTES.vote }
  if (stage === 'results') return { label: 'See the winners', to: ROUTES.results }
  return { label: 'How it works', to: ROUTES.howWinnersAreChosen }
}