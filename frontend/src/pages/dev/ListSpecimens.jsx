import { useState } from 'react'
import PageSection from '../../components/ui/PageSection.jsx'
import ReferenceCard from '../../components/ui/ReferenceCard.jsx'
import RuledList from '../../components/ui/RuledList.jsx'
import RuledListItem from '../../components/ui/RuledListItem.jsx'

// Wording is the copy deck's gate names and lines. Dates here are specimen data.
const GATES = [
  { numeral: '01', title: 'Nominations', meta: '9 to 22 February 2027', tag: 'OPEN NOW',
    text: 'The public nominates people and institutions in 20 categories. There is no entry fee.' },
  { numeral: '02', title: 'Shortlist', meta: '23 February to 1 March',
    text: 'The GEGA team reviews every entry and shortlists seven nominees per category.' },
  { numeral: '03', title: 'Jury', meta: '2 to 15 March',
    text: 'Six jurors rate the shortlist from one to five stars, in private. The top three in each category become finalists.' },
  { numeral: '04', title: 'Public Vote', meta: '17 March to 8 April',
    text: 'Verified voters choose one finalist in each category. The public vote alone decides the winner.' },
  { numeral: '05', title: 'Results', meta: 'April',
    text: 'Votes are locked, audited and sealed. Winners are announced on awards night.' },
]

function Label({ children }) {
  return <p className="text-muted text-sm tracking-[0.16em] uppercase">{children}</p>
}

export default function ListSpecimens() {
  const [chosen, setChosen] = useState(2)

  return (
    <>
      <PageSection tone="paper">
        <Label>10 Ruled list: the five gates</Label>
        <RuledList ordered label="The five gates" className="mt-6">
          {GATES.map((gate) => (
            <RuledListItem key={gate.numeral} numeral={gate.numeral} title={gate.title} meta={gate.meta} tag={gate.tag}>
              {gate.text}
            </RuledListItem>
          ))}
        </RuledList>
      </PageSection>

      <PageSection tone="ink">
        <Label>11 Ruled list: ballot overview (tappable)</Label>
        <RuledList label="Your ballot" className="mt-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <RuledListItem
              key={n}
              as="button"
              title={`Category ${n}`}
              mark={n <= 3 ? 'done' : 'todo'}
              markLabel={n <= 3 ? 'Voted' : 'Not yet voted'}
            />
          ))}
        </RuledList>
      </PageSection>

      <PageSection tone="ivory">
        <Label>12 Selectable rows and reference cards</Label>
        <RuledList label="Categories" className="mt-6">
          {[1, 2, 3, 4].map((n) => (
            <RuledListItem
              key={n}
              as="button"
              aria-pressed={chosen === n}
              onClick={() => setChosen(n)}
              numeral={String(n).padStart(2, '0')}
              title={`Category ${n}`}
              mark={chosen === n ? 'selected' : undefined}
            />
          ))}
        </RuledList>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <ReferenceCard label="Your reference number" code="GEGA-27-4F8K2" />
          <ReferenceCard label="Ballot reference" code="GEGA-V-27-8K2F4Q" />
        </div>
      </PageSection>
    </>
  )
}