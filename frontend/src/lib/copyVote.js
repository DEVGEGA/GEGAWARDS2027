// Voting wording from the copy deck, plus the changes marked PROPOSED/NEW.
export const voteCopy = {
  title: 'Vote - GEGA 2027',
  description: 'Verify once and vote in each of the 20 GEGA 2027 categories. One vote per person per category.',
  before: (date) => `Voting opens on ${date}. Finalists will be announced the same day.`,
  closed: 'Voting has closed. Results will be announced on awards night.',
  verifyHeading: 'Verify to vote',
  verifyText:
    'Verify once with a one-time code and you can vote in all 20 categories. You may cast one vote per person in each category.',
  emailLabel: 'Your email address',
  phoneLabel: 'Your phone number',
  securityLine: 'We use a security check to keep out automated votes.',
  sendCode: 'Send code',
  verifyContinue: 'Verify and continue',
  ballotHeading: 'Your ballot',
  voted: (count) => `${count} of 20 categories voted`,
  rowVoted: 'Voted',
  rowNotYet: 'Not yet voted',
  continueVoting: 'Continue voting',
  finishForNow: 'Finish for now', // NEW, not in the deck
  categoryLabel: (position) => `Category ${position} of 20`,
  // PROPOSED: the deck says "once sealed", but a vote is final once it is cast.
  instruction: 'Choose one finalist. Your vote is final once cast.',
  note: 'Finalists appear in random order. Live tallies are hidden until results night.',
  cast: 'Cast vote and continue',
  castFinish: 'Cast vote and finish',
  recorded: 'Your vote has been recorded.',
  errors: {
    choose: 'Choose a finalist to continue.',
    already: 'You have already voted in this category.',
    expired: 'Your session has expired. Verify again to continue. Your votes so far are saved.',
    tooMany: 'Too many requests. Please wait a moment and try again.',
  },
  // PROPOSED wording, replacing "sealed" (see the F6 note on the proof paragraph).
  done: {
    heading: 'Your vote is recorded.',
    text: 'Each vote is time-stamped and sealed in a batch linked to the one before, so any change would be detected.',
    refLabel: 'Ballot reference',
    all: 'Voted in 20 of 20 categories',
    tallies: 'Tallies are hidden until results night',
    recordedAt: (when) => `Recorded ${when}`,
    home: 'Back to GEGA 2027',
    share: 'Share GEGA 2027',
  },
  partial: {
    heading: 'Your votes so far are recorded.',
    text: (count, date) => `${count} of 20 categories voted. You can return and vote in the rest until ${date}.`,
  },
}