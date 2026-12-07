import { useContext } from 'react'
import { PhasesContext } from './phasesContext.js'

export default function usePhases() {
  return useContext(PhasesContext)
}