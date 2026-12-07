import { useEffect } from 'react'

// Sets the browser tab title and the description for the current page.
export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title
    const tag = document.querySelector('meta[name="description"]')
    if (tag && description) tag.setAttribute('content', description)
  }, [title, description])
}