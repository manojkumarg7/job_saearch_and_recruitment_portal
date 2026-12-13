import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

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

export function DataPagination({ page, pageSize, total, onPageChange }) {
  if (total <= pageSize) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  return <nav className="data-pagination" aria-label="Table pages">
    <span>Showing {start}–{end} of {total}</span>
    <div>
      <button type="button" className="button outline compact" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={14} /> Previous</button>
      <span aria-live="polite">Page {page} of {pages}</span>
      <button type="button" className="button outline compact" onClick={() => onPageChange(Math.min(pages, page + 1))} disabled={page >= pages} aria-label="Next page">Next <ChevronRight size={14} /></button>
    </div>
  </nav>
}
