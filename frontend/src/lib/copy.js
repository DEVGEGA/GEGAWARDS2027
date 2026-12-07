// Wording from the approved copy deck (Section 1A). Components import text
// from here and never invent their own. If the deck changes, edit this file.
export const copy = {
  ui: {
    copy: 'Copy',
    copied: 'Copied',
  },
  photo: {
    wrongType: 'This file is not a JPG, PNG or WebP image.',
    tooLarge: 'This image is larger than 2 MB.',
  },
  home: {
    title: 'GEGA 2027 - Gateway Excellence & Governance Awards',
    description:
      'Nominate, follow and vote in the Gateway Excellence & Governance Awards, honouring those moving Ogun State forward. Abeokuta, April 2027.',
    heroAlt: 'Line drawing of a rock outcrop inside an arch.',
    // PROPOSED, awaiting client approval. Replaces the deck's "linked to the one
    // before it, so it cannot be changed or counted twice", because votes are
    // sealed in batches and a change is detected, not made impossible.
    proof:
      'Every vote is time-stamped and sealed in a batch linked to the one before, so any change would be detected. Results are audited before they are announced.',
    error: 'Something went wrong on our side. Please try again in a moment.',
  },
}