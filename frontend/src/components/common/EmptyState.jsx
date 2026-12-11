import { Search } from 'lucide-react'

export function EmptyState({
  title,
  body
}) {
  return <div className="empty-state"><span><Search size={19} /></span><b>{title}</b><p>{body}</p></div>;
}
