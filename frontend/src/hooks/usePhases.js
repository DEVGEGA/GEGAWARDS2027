import { api } from '../api/client.js'
import useResource from './useResource.js'

export default function usePhases() {
  return useResource('phases', api.getPhases)
}