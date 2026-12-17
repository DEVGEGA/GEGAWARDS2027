import { copy } from './copy.js'

// Nomination wording after Charles's notes (14 December). Everything not listed here
// still comes from copy.js.
export const T = {
  ...copy.nominate,
  checklist: [
    'The category you are nominating for (24 categories)',
    "The nominee's full name and role or organisation",
    'A short account of what they did, when, and what difference it made in Ogun State',
    'Up to three links that support your nomination',
    'Your own name, email address and phone number',
  ],
  steps: {
    category: 'Choose a category',
    nominee: 'Who are you nominating?',
    reasons: 'Why do they deserve it?',
    nominator: 'About you, the nominator',
    review: 'Check your nomination',
    verify: 'Verify and submit',
  },
  categoryHelper:
    'You can nominate once in each category. The six GEGA tributes are conferred by GEGA and are not nominated.',
  juryNote: 'The jury decides these honours. There is no public vote.',
  prompt: 'What did they do, when, and what difference did it make in Ogun State?',
  reviewNote: 'Nominations cannot be edited after submission. Check everything before you continue.',
  labels: {
    ...copy.nominate.labels,
    contact: 'Website or contact (optional)',
    achievements: 'What did they do, when, and what difference did it make in Ogun State?',
  },
  buttons: { ...copy.nominate.buttons, review: 'Continue to verify' },
}