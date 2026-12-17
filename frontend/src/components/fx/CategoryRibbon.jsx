import { api } from '../../api/client.js'
import useResource from '../../hooks/useResource.js'

export default function CategoryRibbon() {
  const { data } = useResource('categories-ribbon', api.getCategories)
  if (!data || data.length === 0) return null
  const names = data.filter((c) => c.kind !== 'jury').map((c) => c.name)
  const row = (hidden) => (
    <ul className="flex gap-10" aria-hidden={hidden || undefined}>
      {names.map((name) => (
        <li key={name} className="font-heading text-muted text-xl whitespace-nowrap md:text-2xl">{name}</li>
      ))}
    </ul>
  )
  return (
    <div className="ribbon rule-t rule-b mt-10 py-5" aria-label="The 20 voting categories" role="group">
      <div className="ribbon-track">{row(false)}{row(true)}</div>
      <ul className="ribbon-list">
        {names.map((name) => <li key={name} className="text-muted">{name}</li>)}
      </ul>
    </div>
  )
}