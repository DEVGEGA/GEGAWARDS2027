import { api } from '../api/client.js'
import useResource from './useResource.js'

export default function useCategories() {
  return useResource('categories', api.getCategories)
}