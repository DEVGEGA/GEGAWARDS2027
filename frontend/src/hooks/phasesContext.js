import { createContext } from 'react'

// One shared copy of the phases for the whole site, so the header and the page
// do not each ask the server.
export const PhasesContext = createContext({
  data: null,
  error: null,
  loading: true,
  reload: () => {},
})