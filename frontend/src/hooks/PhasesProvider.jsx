import { api } from '../api/client.js'
import { PhasesContext } from './phasesContext.js'
import useResource from './useResource.js'

export default function PhasesProvider({ children }) {
  const value = useResource('phases', api.getPhases)
  return <PhasesContext.Provider value={value}>{children}</PhasesContext.Provider>
}