import { useEffect, useRef, useCallback } from 'react'

export function useInfiniteScroll({ onLoadMore, hasMore, loading }) {
  const observerRef = useRef(null)
  const sentinelRef = useRef(null)

  const handleIntersect = useCallback(
    (entries) => {
      const [entry] = entries
      if (entry.isIntersecting && hasMore && !loading) {
        onLoadMore()
      }
    },
    [hasMore, loading, onLoadMore]
  )

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect()

    observerRef.current = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '200px',
      threshold: 0.1,
    })

    const el = sentinelRef.current
    if (el) observerRef.current.observe(el)

    return () => observerRef.current?.disconnect()
  }, [handleIntersect])

  return sentinelRef
}
