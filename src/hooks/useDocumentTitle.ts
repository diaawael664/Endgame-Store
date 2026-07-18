import { useEffect } from 'react'

const setMeta = (selector: string, content: string) => {
  const el = document.head.querySelector<HTMLMetaElement>(selector)
  if (el) el.content = content
}

// Sets the document title per page and keeps og:title / meta description in sync
// (basic SEO). Pass an optional description for pages that warrant a custom one.
export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    const prevTitle = document.title
    const full = `${title} · Endgame Store`
    document.title = full
    setMeta('meta[property="og:title"]', full)
    if (description) {
      setMeta('meta[name="description"]', description)
      setMeta('meta[property="og:description"]', description)
    }
    return () => {
      document.title = prevTitle
    }
  }, [title, description])
}
