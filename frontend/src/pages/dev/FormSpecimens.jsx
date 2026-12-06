import { useState } from 'react'
import CodeInput from '../../components/ui/CodeInput.jsx'
import FileDrop from '../../components/ui/FileDrop.jsx'
import FinalistRow from '../../components/ui/FinalistRow.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrintedField from '../../components/ui/PrintedField.jsx'

// Specimen data only. Real finalists come from the API.
const FINALISTS = [
  { id: 'a', name: 'Finalist A', role: 'Role', organisation: 'Organisation', citation: 'One-line citation.' },
  { id: 'b', name: 'Finalist B', role: 'Role', organisation: 'Organisation', citation: 'One-line citation.' },
  { id: 'c', name: 'Finalist C', role: 'Role', organisation: 'Organisation', citation: 'One-line citation.' },
]

function Label({ children }) {
  return <p className="text-muted text-sm tracking-[0.16em] uppercase">{children}</p>
}

export default function FormSpecimens() {
  const [name, setName] = useState('')
  const [story, setStory] = useState('')
  const [code, setCode] = useState('')
  const [picked, setPicked] = useState('b')

  return (
    <>
      <PageSection tone="paper">
        <Label>08 Printed fields, code input and photo drop</Label>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <PrintedField
            id="s-name"
            label="Nominee's full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <PrintedField
            id="s-name-error"
            label="Nominee's full name"
            error="Enter the nominee's full name."
            defaultValue=""
          />
          <PrintedField
            as="select"
            id="s-link"
            label="Link to Ogun State"
            helper="Tell us how this person or institution is connected to Ogun State."
            defaultValue=""
          >
            <option value=""></option>
            <option value="born">Born in Ogun State</option>
            <option value="based">Based in Ogun State</option>
            <option value="serves">Serves Ogun State</option>
            <option value="other">Other</option>
          </PrintedField>
          <PrintedField
            as="textarea"
            id="s-story"
            label="Achievements in the eligibility period"
            helper="Be specific: what did they do, when, and what changed because of it?"
            counter={`${story.length} of 1,500 characters`}
            maxLength={1500}
            value={story}
            onChange={(event) => setStory(event.target.value)}
          />
          <CodeInput
            id="s-code"
            label="Enter the six-digit code we sent to name@example.com. It expires in 10 minutes."
            value={code}
            onChange={setCode}
          />
          <CodeInput
            id="s-code-error"
            label="Enter the six-digit code we sent to name@example.com. It expires in 10 minutes."
            error="That code is not correct. You have 2 attempts left."
            value="123"
            onChange={() => {}}
          />
          <FileDrop
            label="Photo of the nominee"
            helper="JPG, PNG or WebP, up to 2 MB. Use a clear, recent photo."
          />
        </div>
      </PageSection>

      <PageSection tone="ivory">
        <Label>09 Finalist rows (second row selected)</Label>
        <div data-tone="paper" className="rule-all mt-6 p-5">
          <fieldset>
            <legend className="font-heading text-2xl leading-tight">Category title</legend>
            <p className="mt-2">Choose one finalist. Your vote is final once sealed.</p>
            <div className="mt-4">
              {FINALISTS.map((finalist) => (
                <FinalistRow
                  key={finalist.id}
                  groupName="specimen-category"
                  candidate={finalist}
                  selected={picked === finalist.id}
                  onSelect={setPicked}
                />
              ))}
            </div>
          </fieldset>
        </div>
      </PageSection>
    </>
  )
}