// Page addresses. The backend must serve the same paths (share previews, B5).
export const ROUTES = {
  home: '/',
  about: '/about',
  honours: '/honours',
  howWinnersAreChosen: '/how-winners-are-chosen',
  nominees: '/nominees',
  news: '/news',
  faq: '/faq',
  contact: '/contact',
  partners: '/partners-and-media',
  terms: '/terms-and-privacy',
  nominate: '/nominate',
  vote: '/vote',
  results: '/results',
}

// Main menu, in the copy deck's order.
export const MENU = [
  ['About', ROUTES.about],
  ['The Honours', ROUTES.honours],
  ['How Winners Are Chosen', ROUTES.howWinnersAreChosen],
  ['Nominees', ROUTES.nominees],
  ['Results', ROUTES.results],
  ['News', ROUTES.news],
  ['FAQ', ROUTES.faq],
  ['Contact', ROUTES.contact],
]