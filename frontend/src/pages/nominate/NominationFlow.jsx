import { useRef, useState } from 'react'
import { api } from '../../api/client.js'
import StepArches from '../../components/gate/StepArches.jsx'
import StepTransition from '../../components/motion/StepTransition.jsx'
import CodeInput from '../../components/ui/CodeInput.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import PrintedField from '../../components/ui/PrintedField.jsx'
import RuledList from '../../components/ui/RuledList.jsx'
import RuledListItem from '../../components/ui/RuledListItem.jsx'
import useCategories from '../../hooks/useCategories.js'
import useCooldown from '../../hooks/useCooldown.js'
import useDraft from '../../hooks/useDraft.js'
import useTurnstile from '../../components/ui/useTurnstile.jsx'
import { copy } from '../../lib/copy.js'
import { T } from '../../lib/copyNominate.js'
import { ROUTES } from '../../lib/routes.js'
import { isEmail, isFilled, isHttpsLink, isNigerianMobile, toE164 } from '../../lib/validators.js'

const TOTAL = 6

const INITIAL = {
  step: 1,
  category: null,
  nomineeName: '',
  nomineeRole: '',
  nomineeContact: '',
  reasons: '',
  links: ['', '', ''],
  nominatorName: '',
  email: '',
  phone: '',
  consent: false,
}

// Moves keyboard and screen-reader focus to the new step's heading.
const focusOnMount = (element) => {
  if (element) element.focus()
}

function StepHeading({ children }) {
  return (
    <h2 ref={focusOnMount} tabIndex={-1} className="font-heading text-3xl leading-tight focus:outline-none md:text-4xl">
      {children}
    </h2>
  )
}

function focusFirstInvalid() {
  setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 50)
}

export default function NominationFlow({ onDone }) {
  const [draft, update, reset] = useDraft(INITIAL)
  const { data: categories, error: categoriesError, reload: reloadCategories } = useCategories()
  const [codeSent, setCodeSent] = useState(false)
  const [verified, setVerified] = useState(false)
  const [code, setCode] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [duplicate, setDuplicate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [direction, setDirection] = useState(1)
  const [cooldown, setCooldown] = useCooldown()
  const lock = useRef(false)
  const turnstile = useTurnstile()

  // After a refresh the code is gone, so the flow resumes at the review at the latest.
  const step = codeSent ? draft.step : Math.min(draft.step, 5)
  const category = categories?.find((item) => item.id === draft.category)

  const groups = []
  for (const item of categories ?? []) {
    let group = groups.find((entry) => entry.name === item.group)
    if (!group) {
      group = { name: item.group, kind: item.kind, items: [] }
      groups.push(group)
    }
    group.items.push(item)
  }

  const bind = (name) => ({
    value: draft[name],
    onChange: (event) => {
      update({ [name]: event.target.value })
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
    error: errors[name],
  })

  function jumpTo(target) {
    setDirection(target < step ? -1 : 1)
    setErrors({})
    setFormError('')
    setDuplicate(false)
    update({ step: target })
  }

  function validateStep(number) {
    const e = T.errors
    const found = {}
    if (number === 1 && !draft.category) found.category = e.category
    if (number === 2) {
      if (!isFilled(draft.nomineeName)) found.nomineeName = e.nomineeName
      if (!isFilled(draft.nomineeRole)) found.nomineeRole = e.nomineeRole
    }
    if (number === 3) {
      if (draft.reasons.trim().length < 50) found.reasons = e.reasons
      draft.links.forEach((value, index) => {
        if (value.trim() && !isHttpsLink(value)) found[`link${index}`] = e.link
      })
    }
    if (number === 4) {
      if (!isFilled(draft.nominatorName)) found.nominatorName = e.nominatorName
      if (!isEmail(draft.email)) found.email = e.email
      if (!isNigerianMobile(draft.phone)) found.phone = e.phone
      if (!draft.consent) found.consent = e.consent
    }
    return found
  }

  function messageFor(error) {
    if (error.status === 0) return copy.errors.offline
    if (error.status === 429) return T.errors.tooMany
    if (error.message === 'security_check_failed') return 'The security check did not pass. Please try again.'
    return copy.errors.generic
  }

  async function sendCode() {
    if (lock.current) return
    if (!turnstile.token) {
      setFormError('Please wait for the security check to finish, then try again.')
      return
    }
    lock.current = true
    setBusy(true)
    setFormError('')
    try {
      const response = await api.requestVerification({
        channel: 'email',
        contact: draft.email.trim(),
        turnstile_token: turnstile.token,
      })
      setCooldown(response.data?.cooldown_seconds ?? 60)
      setCodeSent(true)
      setVerified(false)
      setCode('')
      setErrors({})
      if (step !== TOTAL) {
        setDirection(1)
        update({ step: TOTAL })
      }
    } catch (error) {
      setFormError(messageFor(error))
    } finally {
      turnstile.reset() // a token works only once
      lock.current = false
      setBusy(false)
    }
  }

  async function next() {
    const found = validateStep(step)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) {
      focusFirstInvalid()
      return
    }
    if (step < 5) {
      jumpTo(step + 1)
      return
    }
    await sendCode()
  }

  function buildBody() {
    const body = new FormData()
    body.append('category_id', String(draft.category))
    body.append('nominee_name', draft.nomineeName.trim())
    body.append('nominee_role', draft.nomineeRole.trim())
    if (draft.nomineeContact.trim()) body.append('nominee_contact', draft.nomineeContact.trim())
    body.append('reasons', draft.reasons.trim())
    draft.links.filter((link) => link.trim()).forEach((link) => body.append('evidence_links[]', link.trim()))
    body.append('nominator_name', draft.nominatorName.trim())
    body.append('nominator_email', draft.email.trim())
    body.append('nominator_phone', toE164(draft.phone))
    body.append('consent', '1')
    body.append('consent_version', T.consent.version)
    return body
  }

  function handleSubmitError(error) {
    if (error.status === 422 && error.message === 'code_invalid') {
      setErrors({ code: T.errors.codeWrong(error.errors?.attempts_left ?? 0) })
    } else if (error.status === 422 && error.message === 'code_expired') {
      setErrors({ code: T.errors.codeExpired })
    } else if (error.status === 409) {
      setFormError(T.errors.duplicate)
      setDuplicate(true)
    } else {
      setFormError(messageFor(error))
    }
  }

  async function submit() {
    if (lock.current) return
    if (code.length !== 6) {
      setErrors({ code: T.errors.codeShort })
      focusFirstInvalid()
      return
    }
    lock.current = true
    setBusy(true)
    setErrors({})
    setFormError('')
    try {
      if (!verified) {
        await api.confirmVerification({ contact: draft.email.trim(), code })
        setVerified(true)
      }
      const response = await api.submitNomination(buildBody())
      reset()
      onDone(response.data.reference)
    } catch (error) {
      handleSubmitError(error)
      focusFirstInvalid()
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  function renderStep() {
    if (step === 1) {
      return (
        <>
          <StepHeading>{T.steps.category}</StepHeading>
          <p className="text-muted mt-3">{T.categoryHelper}</p>
          {!categories && !categoriesError && <p role="status" className="mt-6">Loading…</p>}
          {categoriesError && (
            <div role="alert" className="mt-6">
              <p className="text-error">{copy.errors.generic}</p>
              <button type="button" onClick={reloadCategories} className="mt-2 inline-flex min-h-12 items-center underline underline-offset-4">Try again</button>
            </div>
          )}
          {groups.map((group) => (
            <section key={group.name} className="mt-8">
              <h3 className="font-heading text-xl">{group.name}</h3>
              {group.kind === 'jury' && <p className="text-muted mt-1">{T.juryNote}</p>}
              <RuledList label={group.name} className="mt-3">
                {group.items.map((item) => (
                  <RuledListItem
                    key={item.id}
                    as="button"
                    aria-pressed={draft.category === item.id}
                    onClick={() => {
                      update({ category: item.id })
                      setErrors({})
                    }}
                    numeral={String(item.id).padStart(2, '0')}
                    title={item.name}
                    mark={draft.category === item.id ? 'selected' : undefined}
                  />
                ))}
              </RuledList>
            </section>
          ))}
          {errors.category && <p className="text-error mt-4">{errors.category}</p>}
        </>
      )
    }

    if (step === 2) {
      return (
        <>
          <StepHeading>{T.steps.nominee}</StepHeading>
          <p className="mt-3">
            Category: {category?.name}
            <button type="button" onClick={() => jumpTo(1)} className="ml-3 inline-flex min-h-12 items-center underline underline-offset-4">
              {T.buttons.change}
            </button>
          </p>
          <div className="mt-6 grid gap-8">
            <PrintedField id="nominee-name" label={T.labels.nomineeName} autoComplete="off" {...bind('nomineeName')} />
            <PrintedField id="nominee-role" label={T.labels.role} autoComplete="off" {...bind('nomineeRole')} />
            <PrintedField id="nominee-contact" label={T.labels.contact} autoComplete="off" {...bind('nomineeContact')} />
          </div>
        </>
      )
    }

    if (step === 3) {
      return (
        <>
          <StepHeading>{T.steps.reasons}</StepHeading>
          <PrintedField
            as="textarea"
            id="reasons"
            className="mt-6"
            label={T.prompt}
            helper={T.helpers.achievements}
            counter={`${draft.reasons.length} of 1,500 characters`}
            maxLength={1500}
            {...bind('reasons')}
          />
          <fieldset className="mt-8">
            <legend className="text-sm tracking-[0.16em] uppercase">{T.labels.evidence}</legend>
            <p className="text-muted mt-1">{T.helpers.evidence}</p>
            <div className="mt-4 grid gap-6">
              {draft.links.map((value, index) => (
                <PrintedField
                  key={index}
                  id={`link-${index}`}
                  label={`Link ${index + 1} (optional)`}
                  inputMode="url"
                  autoComplete="off"
                  placeholder="https://"
                  value={value}
                  error={errors[`link${index}`]}
                  onChange={(event) => {
                    const links = draft.links.map((current, i) => (i === index ? event.target.value : current))
                    update({ links })
                    setErrors((current) => ({ ...current, [`link${index}`]: undefined }))
                  }}
                />
              ))}
            </div>
          </fieldset>
        </>
      )
    }

    if (step === 4) {
      return (
        <>
          <StepHeading>{T.steps.nominator}</StepHeading>
          <p className="text-muted mt-3">{T.helpers.nominator}</p>
          <div className="mt-6 grid gap-8">
            <PrintedField id="your-name" label={T.labels.yourName} autoComplete="name" {...bind('nominatorName')} />
            <PrintedField id="your-email" type="email" inputMode="email" label={T.labels.email} autoComplete="email" {...bind('email')} />
            <PrintedField id="your-phone" type="tel" label={T.labels.phone} autoComplete="tel" {...bind('phone')} />
          </div>
          <div className="mt-8">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={draft.consent}
                aria-invalid={errors.consent ? 'true' : undefined}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                onChange={(event) => {
                  update({ consent: event.target.checked })
                  setErrors((current) => ({ ...current, consent: undefined }))
                }}
                className="accent-ink mt-1 h-6 w-6 shrink-0"
              />
              <span>
                {T.consent.before}
                <a href={ROUTES.terms} target="_blank" rel="noopener" className="underline underline-offset-4">
                  {T.consent.link}
                </a>
                <span className="sr-only"> (opens in a new tab)</span>
                {T.consent.after}
              </span>
            </label>
            {errors.consent && <p id="consent-error" className="text-error mt-2">{errors.consent}</p>}
          </div>
        </>
      )
    }

    if (step === 5) {
      const links = draft.links.map((link) => link.trim()).filter(Boolean)
      const rows = [
        ['Category', category?.name, 1],
        ['Nominee', [draft.nomineeName, draft.nomineeRole, draft.nomineeContact].filter((part) => part.trim()).join(' · '), 2],
        ['Why they deserve it', draft.reasons, 3],
        ['Links', links.length ? links.join('\n') : 'None', 3],
        ['You', [draft.nominatorName, draft.email, draft.phone].join(' · '), 4],
      ]
      return (
        <>
          <StepHeading>{T.steps.review}</StepHeading>
          <p className="mt-3 font-bold">{T.reviewNote}</p>
          <dl className="mt-4">
            {rows.map(([label, value, target]) => (
              <div key={label} className="rule-b flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <dt className="text-muted text-sm tracking-[0.16em] uppercase">{label}</dt>
                  <dd className="mt-1 break-words whitespace-pre-line">{value}</dd>
                </div>
                <button type="button" onClick={() => jumpTo(target)} className="inline-flex min-h-12 shrink-0 items-center underline underline-offset-4">
                  {T.buttons.change}
                  <span className="sr-only"> {label}</span>
                </button>
              </div>
            ))}
          </dl>
        </>
      )
    }

    return (
      <>
        <StepHeading>{T.steps.verify}</StepHeading>
        <CodeInput
          id="code"
          className="mt-6"
          label={`Enter the six-digit code we sent to ${draft.email.trim()}. It expires in 10 minutes.`}
          value={code}
          onChange={(value) => {
            setCode(value)
            setErrors({})
          }}
          error={errors.code}
        />
        <p className="text-muted mt-4">
          {cooldown > 0 ? (
            `You can request a new code in ${cooldown} ${cooldown === 1 ? 'second' : 'seconds'}.`
          ) : (
            <button
              type="button"
              onClick={sendCode}
              disabled={busy}
              className="inline-flex min-h-12 items-center underline underline-offset-4"
              style={{ color: 'var(--band-fg)' }}
            >
              {T.buttons.resend}
            </button>
          )}
        </p>
      </>
    )
  }

  return (
    <PageSection tone="ivory" divider={false}>
      <StepArches total={TOTAL} current={step} label={`Step ${step} of ${TOTAL}`} />
      <p className="mt-3 text-sm tracking-[0.16em] uppercase">Step {step} of {TOTAL}</p>
      <div data-tone="paper" className="rule-all mt-6 max-w-2xl p-5 md:p-8">
        <StepTransition stepKey={step} direction={direction}>
          {renderStep()}
        </StepTransition>

        {step >= 5 && turnstile.widget}

        {formError && <p role="alert" className="text-error mt-6">{formError}</p>}
        {duplicate && (
          <button type="button" onClick={() => jumpTo(1)} className="mt-2 inline-flex min-h-12 items-center underline underline-offset-4">
            {T.buttons.change}
          </button>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-6">
          {step < TOTAL ? (
            <PrimaryButton onClick={next} disabled={busy}>
              {step === 5 ? T.buttons.review : T.buttons.continue}
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={submit} disabled={busy}>
              {T.buttons.submit}
            </PrimaryButton>
          )}
          {step > 1 && (
            <button type="button" onClick={() => jumpTo(step - 1)} className="inline-flex min-h-12 items-center underline underline-offset-4">
              {T.buttons.back}
            </button>
          )}
        </div>
      </div>
    </PageSection>
  )
}