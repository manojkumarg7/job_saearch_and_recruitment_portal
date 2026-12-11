export default function StatsCard({ title, value, note, icon: Icon, tone = 'lavender' }) {
  return <article className="stat-card">
    <div className="stat-top">
      <span>{title}</span>
      {Icon && <span className={`stat-icon ${tone}`}><Icon size={17} /></span>}
    </div>
    <strong>{value}</strong>
    {note && <small>{note}</small>}
  </article>
}
