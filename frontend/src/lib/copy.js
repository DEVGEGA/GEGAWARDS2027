// Wording from the approved copy deck (Section 1A). Components import text
// from here and never invent their own. If the deck changes, edit this file.
export const copy = {
  ui: {
    copy: 'Copy',
    copied: 'Copied',
  },
  errors: {
    generic: 'Something went wrong on our side. Please try again in a moment.',
    offline: 'You appear to be offline. Reconnect and try again.',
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
  nominate: {
    title: 'Nominate - GEGA 2027',
    description:
      'Nominate a person or institution moving Ogun State forward. Free to enter. Nominations close on 22 February 2027.',
    heading: 'Nominate someone',
    intro: 'Nominate a person or institution moving Ogun State forward. It takes about five minutes.',
    beforeText: 'There is no entry fee. Read the checklist below so you are ready.',
    closedThanks: 'Thank you to everyone who took part.',
    checklistHeading: 'Before you start',
    checklist: [
      'The category you are nominating for (20 voting categories)',
      "The nominee's full name and role or organisation",
      'A short account of their achievements in the eligibility period',
      'Up to three links that support your nomination',
      'A clear photo of the nominee (JPG, PNG or WebP, up to 2 MB)',
      'Your own name, email address and phone number',
    ],
    note: 'Nominations cannot be edited after submission.',
    start: 'Start nomination',
    steps: {
      category: 'Choose a category',
      nominee: 'Who are you nominating?',
      reasons: 'Why do they deserve it?',
      nominator: 'About you, the nominator',
      verify: 'Verify and submit',
    },
    categoryHelper:
      'You can nominate once in each category. Jury-only honours and GEGA tributes are not open for nomination.',
    searchLabel: 'Search categories',
    noMatch: 'No categories match your search.', // NEW, not in the deck
    labels: {
      nomineeName: "Nominee's full name",
      role: 'Role or organisation',
      link: 'Link to Ogun State',
      contact: "Nominee's contact (optional)",
      photo: 'Photo of the nominee',
      achievements: 'Achievements in the eligibility period',
      evidence: 'Evidence links (optional, up to three)',
      yourName: 'Your full name',
      email: 'Your email address',
      phone: 'Your phone number',
    },
    helpers: {
      link: 'Tell us how this person or institution is connected to Ogun State.',
      photo: 'JPG, PNG or WebP, up to 2 MB. Use a clear, recent photo.',
      achievements: 'Be specific: what did they do, when, and what changed because of it?',
      evidence: 'News articles, official pages or reports that support your nomination.',
      nominator: 'We use these to verify you and send your receipt. They are never shown publicly.',
    },
    // Example options from the deck. GEGA must confirm the real list.
    linkOptions: [
      ['born', 'Born in Ogun State'],
      ['based', 'Based in Ogun State'],
      ['serves', 'Serves Ogun State'],
      ['other', 'Other'],
    ],
    consent: {
      before: 'I confirm that the information I have given is accurate, that I have read the ',
      link: 'Privacy Notice',
      after: ', and that I consent to GEGA using my details to process this nomination.',
      version: '1.0',
    },
    buttons: {
      continue: 'Continue',
      back: 'Back',
      change: 'Change',
      submit: 'Submit nomination',
      resend: 'Resend code', // NEW, not in the deck
    },
    errors: {
      category: 'Choose a category to continue.', // NEW, not in the deck
      nomineeName: "Enter the nominee's full name.",
      nomineeRole: "Enter the nominee's role or organisation.",
      ogunLink: 'Choose a link to Ogun State.',
      reasons: "Describe the nominee's achievements in at least 50 characters.",
      link: 'Enter a web address that starts with https://',
      nominatorName: 'Enter your full name.',
      email: 'Enter a valid email address.',
      phone: 'Enter a valid Nigerian mobile number.',
      consent: 'Tick the box to continue.',
      codeShort: 'Enter the six-digit code.', // NEW, not in the deck
      codeWrong: (left) => `That code is not correct. You have ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`,
      codeExpired: 'That code has expired. Request a new one.',
      tooMany: 'Too many attempts. Please wait 15 minutes and try again.',
      duplicate: 'You have already nominated someone in this category. Choose another category.',
    },
    confirmation: {
      heading: 'Nomination received',
      label: 'Your reference number',
      text: 'A receipt has been sent to your email address. Nominations cannot be edited after submission. If you spot a mistake, write to hello@thegegawards.com and quote your reference number.',
      another: 'Nominate in another category',
      home: 'Back to home',
    },
  },
}