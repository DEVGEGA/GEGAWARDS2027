import PageSection from '../../components/ui/PageSection.jsx'

// Loads every SVG in the icons folder as a React component. No file names are
// typed here, so the list always matches what is actually in the folder.
const modules = import.meta.glob('../../assets/svg/icons/*.svg', {
  query: '?react',
  import: 'default',
  eager: true,
})

export default function IconSpecimens() {
  const entries = Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))
  return (
    <PageSection tone="ink">
      <p className="text-muted text-sm tracking-[0.16em] uppercase">13 Icons and hero placeholder</p>
      <ul role="list" className="mt-6 grid grid-cols-3 gap-6 md:grid-cols-5">
        {entries.map(([path, Icon]) => (
          <li key={path} className="flex flex-col items-start gap-2">
            <Icon aria-hidden="true" className="h-8 w-8" />
            <span className="text-muted text-sm break-all">{path.split('/').pop()}</span>
          </li>
        ))}
      </ul>
    </PageSection>
  )
}