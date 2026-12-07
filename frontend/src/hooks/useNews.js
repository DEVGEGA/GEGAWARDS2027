import { api } from '../api/client.js'
import useResource from './useResource.js'

export default function useNews() {
  return useResource('news', api.getNews)
}