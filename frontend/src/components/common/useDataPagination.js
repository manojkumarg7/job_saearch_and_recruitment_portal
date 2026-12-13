import { useState } from 'react'

export function useDataPagination(items, pageSize = 25) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(page, pages)
  return {
    page: currentPage,
    pageSize,
    pages,
    total: items.length,
    items: items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    setPage,
  }
}
