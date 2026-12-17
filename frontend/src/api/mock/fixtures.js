import { GROUPS, JURY_HONOURS } from '../../lib/process.js'

// Phase windows. Lagos is UTC+1 all year. Each window closes at 00:00 on the day
// after its last day, so the last minute of the last day still counts.
export const PHASES = [
  { key: 'info_site', opens_at: '2027-01-26T00:00:00+01:00', closes_at: null },
  { key: 'nominations', opens_at: '2027-02-09T00:00:00+01:00', closes_at: '2027-02-23T00:00:00+01:00' },
  { key: 'screening', opens_at: '2027-02-23T00:00:00+01:00', closes_at: '2027-03-02T00:00:00+01:00' },
  { key: 'jury', opens_at: '2027-03-02T00:00:00+01:00', closes_at: '2027-03-16T00:00:00+01:00' },
  { key: 'voting', opens_at: '2027-03-17T00:00:00+01:00', closes_at: '2027-04-09T00:00:00+01:00' },
  { key: 'audit', opens_at: '2027-04-09T00:00:00+01:00', closes_at: '2027-04-15T00:00:00+01:00' },
  { key: 'results', opens_at: null, closes_at: null },
]

// Placeholder news for the design. Replace with real posts from the admin panel.
export const NEWS = [
  { slug: 'news-headline-1', title: 'News headline 1', published_at: '2027-02-12T09:00:00+01:00' },
  { slug: 'news-headline-2', title: 'News headline 2', published_at: '2027-02-05T09:00:00+01:00' },
  { slug: 'news-headline-3', title: 'News headline 3', published_at: '2027-01-26T09:00:00+01:00' },
]

const VOTING = GROUPS.flatMap(([group, names]) => names.map((name) => ({ name, group })))
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

// The 20 voting categories (ballot, ribbon).
export const CATEGORIES = VOTING.map(({ name, group }, index) => ({
  id: index + 1,
  slug: slug(name),
  name,
  group,
  kind: 'voting',
  description: '',
}))

// All 24 that take nominations: the 20 above plus the 4 jury honours.
export const NOMINABLE = [
  ...CATEGORIES,
  ...JURY_HONOURS.map(([name], index) => ({
    id: 21 + index,
    slug: slug(name),
    name,
    group: 'Jury Honours',
    kind: 'jury',
    description: '',
  })),
]

// Draft wording from the copy deck, for GEGA to confirm.
const JURY = [
  ['Elder Statesman', 'For a senior figure whose service has shaped Ogun State over many years.'],
  ['Diaspora Impact', 'For a member of the diaspora whose work has benefited Ogun State.'],
  ['Titan of the State', 'For a leader whose achievements stand out across the state.'],
  ['Person of the Year', 'For the individual whose contribution defined 2026 to 2027.'],
]
const SHAPERS = 'Four honours for people whose work has shaped the state.'
const TRIBUTES = [
  ['Shapers of Ogun', SHAPERS],
  ['Shapers of Ogun', SHAPERS],
  ['Shapers of Ogun', SHAPERS],
  ['Shapers of Ogun', SHAPERS],
  ['Pillar of Ogun', 'For a person or institution that has been a lasting foundation for Ogun State.'],
  ['Posthumous Honour', 'A tribute to a person whose contribution endures beyond their lifetime.'],
]

export const HONOURS = [
  ...CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    group: 'voting',
    description: category.description,
  })),
  ...JURY.map(([name, description], index) => ({ id: 21 + index, name, group: 'jury', description })),
  ...TRIBUTES.map(([name, description], index) => ({ id: 25 + index, name, group: 'tribute', description })),
]