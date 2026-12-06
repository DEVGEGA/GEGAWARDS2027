import ArchImage from './ArchImage.jsx'
import CheckMark from './CheckMark.jsx'

// One finalist, as a radio choice. Render rows in the exact order the API
// returns them and never sort or shuffle them (FS.7).
export default function FinalistRow({ groupName, candidate, selected, onSelect, disabled = false }) {
  return (
    <label
      className={`rule-b focus-ring-within flex min-h-24 cursor-pointer items-start gap-4 border-l-4 py-4 pr-2 pl-3 ${
        selected ? 'border-l-current' : 'border-l-transparent'
      }`}
    >
      <input
        type="radio"
        name={groupName}
        value={candidate.id}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(candidate.id)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className="mt-1 flex h-7 w-7 shrink-0 items-end justify-center border border-current"
      >
        {selected && (
          <span className="flex h-6 w-5 items-center justify-center rounded-t-full bg-gold">
          <CheckMark className="h-3 w-3 text-ink" />
          </span>
        )}
      </span>
      <ArchImage className="w-12 shrink-0" />
      <span className="block min-w-0">
        <span className="font-heading block text-xl leading-tight">{candidate.name}</span>
        <span className="text-muted block">
          {candidate.role}, {candidate.organisation}
        </span>
        <span className="mt-1 block">{candidate.citation}</span>
      </span>
    </label>
  )
}