import { useCallback, useEffect, useRef, useState } from 'react'

import { fetchCatalogSkills, type CatalogItem } from '@/api/catalog'
import type { FiltersState } from '@/widgets/Filters/FiltersSlice'

const PAGE_SIZE = 20

export function useCatalogPagination(filters: FiltersState) {
  const [items, setItems] = useState<CatalogItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null)
  const isLoadingMoreRef = useRef(false)
  const requestVersionRef = useRef(0)

  const fetchPage = useCallback(
    (pageNumber: number) =>
      fetchCatalogSkills({
        type: filters.typeFilter,
        subcategories: filters.categoryFilter,
        gender: filters.genderFilter,
        cities: filters.cityFilter,
        search: filters.search,
        sort: filters.sortBy,
        page: pageNumber,
        pageSize: PAGE_SIZE,
      }),
    [filters],
  )

  useEffect(() => {
    let isCancelled = false
    const requestVersion = ++requestVersionRef.current

    isLoadingMoreRef.current = false
    setItems([])
    setTotal(0)
    setPage(1)
    setError(null)
    setIsLoadingMore(false)
    setIsInitialLoading(true)

    fetchPage(1)
      .then((result) => {
        if (isCancelled || requestVersion !== requestVersionRef.current) return

        setItems(result.items)
        setTotal(result.total)
      })
      .catch(() => {
        if (isCancelled || requestVersion !== requestVersionRef.current) return

        setError('Не удалось загрузить карточки. Попробуйте обновить страницу.')
      })
      .finally(() => {
        if (isCancelled || requestVersion !== requestVersionRef.current) return

        setIsInitialLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [fetchPage])

  const hasMore = items.length < total

  const loadNextPage = useCallback(async () => {
    if (isInitialLoading || isLoadingMoreRef.current || !hasMore || error) return

    const nextPage = page + 1
    const requestVersion = requestVersionRef.current

    isLoadingMoreRef.current = true
    setIsLoadingMore(true)

    try {
      const result = await fetchPage(nextPage)

      if (requestVersion !== requestVersionRef.current) return

      setItems((currentItems) => [...currentItems, ...result.items])
      setTotal(result.total)
      setPage(nextPage)
    } catch {
      if (requestVersion === requestVersionRef.current) {
        setError('Не удалось загрузить следующую порцию карточек.')
      }
    } finally {
      if (requestVersion === requestVersionRef.current) {
        isLoadingMoreRef.current = false
        setIsLoadingMore(false)
      }
    }
  }, [error, fetchPage, hasMore, isInitialLoading, page])

  useEffect(() => {
    const trigger = loadMoreTriggerRef.current

    if (!trigger || !hasMore || isInitialLoading || isLoadingMore || error) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNextPage()
      },
      {
        rootMargin: '200px 0px',
        threshold: 0,
      },
    )

    observer.observe(trigger)

    return () => {
      observer.disconnect()
    }
  }, [error, hasMore, isInitialLoading, isLoadingMore, loadNextPage])

  return {
    items,
    total,
    isInitialLoading,
    isLoadingMore,
    error,
    hasMore,
    loadMoreTriggerRef,
  }
}
