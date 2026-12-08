import { useCallback, useEffect, useState } from 'react'
import { fetchCatalog } from './service'
import type { CatalogResponse } from './types'

type CatalogState = { data: CatalogResponse | null; isLoading: boolean; error: string | null }

export function useCatalog() {
  const [state, setState] = useState<CatalogState>({ data: null, isLoading: true, error: null })
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => {
    setState(previous => ({ ...previous, isLoading: true, error: null }))
    setAttempt(value => value + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchCatalog(controller.signal)
      .then(data => setState({ data, isLoading: false, error: null }))
      .catch(error => {
        if (controller.signal.aborted) return
        setState({ data: null, isLoading: false, error: error instanceof Error ? error.message : '¡Lo sentimos! No pudimos recuperar los productos. Intentá nuevamente' })
      })
    return () => controller.abort()
  }, [attempt])

  return { ...state, retry }
}
