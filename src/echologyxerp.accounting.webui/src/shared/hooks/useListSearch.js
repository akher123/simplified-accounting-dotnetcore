import { useSearchParams } from 'react-router'

/** A list's filters and page, kept in the address bar. */
export function useListSearch(names) {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const values = Object.fromEntries(names.map((name) => [name, searchParams.get(name) ?? '']))

  /**
   * Shows the list for `next`. `extra` holds filters kept outside the form, such as the status tab.
   * Returns true when nothing changed, so the caller can read the list again.
   */
  const show = (next, nextPage = 1, extra = {}) => {
    const params = new URLSearchParams()
    for (const [name, value] of [...names.map((each) => [each, next[each]]), ...Object.entries(extra)]) {
      if (value?.trim()) params.set(name, value.trim())
    }
    if (nextPage > 1) params.set('page', String(nextPage))

    const isSame = params.toString() === searchParams.toString()
    if (!isSame) setSearchParams(params)
    return isSame
  }

  return { page, values, show }
}
