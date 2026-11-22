// src/features/users/hooks/useGoBack.ts

/**
 * Returns a function that goes back to the previous screen of the app
 * (so the users list keeps its filters and page).
 * If the user opened this screen directly (no history inside the app),
 * it goes to the fallback path instead of leaving the app.
 */

import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

export function useGoBack(fallbackPath: string): () => void {
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(() => {
    // "default" is the key of the very first entry: nothing inside the app to go back to.
    if (location.key !== 'default') {
      navigate(-1)
    } else {
      navigate(fallbackPath, { replace: true })
    }
  }, [navigate, location.key, fallbackPath])
}