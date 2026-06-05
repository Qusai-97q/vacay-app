export default function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="bg-white shadow-soft px-8 py-5 flex items-center justify-between">
      <div>
        <h1 className="font-display font-bold text-2xl text-navy">{title}</h1>
        {subtitle && <p className="text-sm text-navy/60 mt-1">{subtitle}</p>}
      </div>
      <div>{actions}</div>
    </header>
  )
}
