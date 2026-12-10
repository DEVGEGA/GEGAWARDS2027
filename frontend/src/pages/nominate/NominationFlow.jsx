import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/client.js'
import StepArches from '../../components/gate/StepArches.jsx'
import StepTransition from '../../components/motion/StepTransition.jsx'
import CodeInput from '../../components/ui/CodeInput.jsx'
import FileDrop from '../../components/ui/FileDrop.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import PrintedField from '../../components/ui/PrintedField.jsx'
import RuledList from '../../components/ui/RuledList.jsx'
import RuledListItem from '../../components/ui/RuledListItem.jsx'
import useCategories from '../../hooks/useCategories.js'
import useDraft from '../../hooks/useDraft.js'
import { VERIFY_BY } from '../../lib/config.js'
import { copy } from '../../lib/copy.js'
import { ROUTES } from '../../lib/routes.js'
import { isEmail, isFilled, isHttpsLink, isNigerianMobile, toE164 } from '../../lib/validators.js'

const T = copy.nominate

const INITIAL = {
  step: 1,
  category: null,
  nomineeName: '',
  nomineeRole: '',
  ogunLink: '',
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
    <h2
      ref={focusOnMount}
      tabIndex={-1}
      className="font-heading text-3xl leading-tight focus:outline-none md:text-4xl"
    >
      {children}
    </h2>
  )
}

function useCooldown() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])
  return [seconds, setSeconds]
}

function focusFirstInvalid() {
  setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 50)
}

export default function NominationFlow({ onDone }) {
  const [draft, update, reset] = useDraft(INITIAL)
  const { data: categories } = useCategories()
  const [photo, setPhoto] = useState(null)
  const [codeSent, setCodeSent] = useState(false)
  const [verified, setVerified] = useState(false)
  const [code, setCode] = useState('')
  const [query, setQuery] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [duplicate, setDuplicate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [direction, setDirection] = useState(1)
  const [cooldown, setCooldown] = useCooldown()
  const lock = useRef(false)

  // After a refresh the code is gone, so the flow resumes at step 4 at the latest.
  const step = codeSent ? draft.step : Math.min(draft.step, 4)
  const category = categories?.find((item) => item.id === draft.category)

  const contactValue = VERIFY_BY === 'sms' ? toE164(draft.phone) : draft.email.trim()
  const contactShown = VERIFY_BY === 'sms' ? draft.phone.trim() : draft.email.trim()

  // Connects a text field to the draft and clears its error as the person types.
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
      if (!draft.ogunLink) found.ogunLink = e.ogunLink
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
      if (VERIFY_BY === 'sms' && !isNigerianMobile(draft.phone)) found.phone = e.phone
      if (!draft.consent) found.consent = e.consent
    }
    return found
  }

  function messageFor(error) {
    if (error.status === 0) return copy.errors.offline
    if (error.status === 429) return T.errors.tooMany
    return copy.errors.generic
  }

  async function sendCode() {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setFormError('')
    try {
      const response = await api.requestVerification({
        channel: VERIFY_BY,
        contact: contactValue,
        turnstile_token: 'mock', // the real security check is added at integration
      })
      setCooldown(response.data?.cooldown_seconds ?? 60)
      setCodeSent(true)
      setVerified(false)
      setCode('')
      setErrors({})
      if (step !== 5) {
        setDirection(1)
        update({ step: 5 })
      }
    } catch (error) {
      setFormError(messageFor(error))
    } finally {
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
    if (step < 4) {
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
    body.append('ogun_link', draft.ogunLink)
    if (draft.nomineeContact.trim()) body.append('nominee_contact', draft.nomineeContact.trim())
    body.append('reasons', draft.reasons.trim())
    draft.links
      .filter((link) => link.trim())
      .forEach((link) => body.append('evidence_links[]', link.trim()))
    if (photo) body.append('photo', photo)
    body.append('nominator_name', draft.nominatorName.trim())
    body.append('nominator_email', draft.email.trim())
    if (VERIFY_BY === 'sms') body.append('nominator_phone', toE164(draft.phone))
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
        await api.confirmVerification({ contact: contactValue, code })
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
      const needle = query.trim().toLowerCase()
      const shown = (categories ?? []).filter((item) => item.name.toLowerCase().includes(needle))
      return (
        <>
          <StepHeading>{T.steps.category}</StepHeading>
          <p className="text-muted mt-3">{T.categoryHelper}</p>
          <PrintedField
            id="category-search"
            type="search"
            label={T.searchLabel}
            className="mt-6"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <RuledList label={T.steps.category} className="mt-6">
            {shown.map((item) => (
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
          {categories && shown.length === 0 && <p className="text-muted mt-4">{T.noMatch}</p>}
          {errors.category && <p className="text-error mt-4">{errors.category}</p>}
        </>
      )
    }

    if (step === 2) {
      return (
        <>
          <StepHeading>{T.steps.nominee}</StepHeading>
          <p className="mt-3">
            Category {draft.category} of 20: {category?.name}
            <button
              type="button"
              onClick={() => jumpTo(1)}
              className="ml-3 inline-flex min-h-12 items-center underline underline-offset-4"
            >
              {T.buttons.change}
            </button>
          </p>
          <div className="mt-6 grid gap-8">
            <PrintedField id="nominee-name" label={T.labels.nomineeName} autoComplete="off" {...bind('nomineeName')} />
            <PrintedField id="nominee-role" label={T.labels.role} autoComplete="off" {...bind('nomineeRole')} />
            <PrintedField
              as="select"
              id="ogun-link"
              label={T.labels.link}
              helper={T.helpers.link}
              {...bind('ogunLink')}
            >
              <option value=""></option>
              {T.linkOptions.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </PrintedField>
            <PrintedField id="nominee-contact" label={T.labels.contact} autoComplete="off" {...bind('nomineeContact')} />
            <FileDrop label={T.labels.photo} helper={T.helpers.photo} initialFile={photo} onChange={setPhoto} />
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
            label={T.labels.achievements}
            helper={T.helpers.achievements}
            counter={`${draft.reasons.length} of 1,500 characters`}
            maxLength={1500}
            {...bind('reasons')}
          />
          <fieldset className="mt-8">
            <legend className="text-sm tracking-[0.16em] uppercase">{T.labels.evidence}</legend>
            <p className="text-muted mt-1">{T.helpers.evidence}</p>
            <div className="mt-2 grid gap-4">
              {draft.links.map((value, index) => (
                <PrintedField
                  key={index}
                  id={`link-${index}`}
                  label={`Evidence link ${index + 1}`}
                  labelClassName="sr-only"
                  inputMode="url"
                  autoComplete="off"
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
            <PrintedField
              id="your-email"
              type="email"
              inputMode="email"
              label={T.labels.email}
              autoComplete="email"
              {...bind('email')}
            />
            {VERIFY_BY === 'sms' && (
              <PrintedField
                id="your-phone"
                type="tel"
                label={T.labels.phone}
                autoComplete="tel"
                {...bind('phone')}
              />
            )}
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
            {errors.consent && (
              <p id="consent-error" className="text-error mt-2">
                {errors.consent}
              </p>
            )}
          </div>
        </>
      )
    }

    return (
      <>
        <StepHeading>{T.steps.verify}</StepHeading>
        <CodeInput
          id="code"
          className="mt-6"
          label={`Enter the six-digit code we sent to ${contactShown}. It expires in 10 minutes.`}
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
      <StepArches current={step} label={`Step ${step} of 5`} />
      <div data-tone="paper" className="rule-all mt-6 max-w-2xl p-5 md:p-8">
        <StepTransition stepKey={step} direction={direction}>
          {renderStep()}
        </StepTransition>

        {formError && (
          <p role="alert" className="text-error mt-6">
            {formError}
          </p>
        )}
        {duplicate && (
          <button
            type="button"
            onClick={() => jumpTo(1)}
            className="mt-2 inline-flex min-h-12 items-center underline underline-offset-4"
          >
            {T.buttons.change}
          </button>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-6">
          {step < 5 ? (
            <PrimaryButton onClick={next} disabled={busy}>
              {T.buttons.continue}
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={submit} disabled={busy}>
              {T.buttons.submit}
            </PrimaryButton>
          )}
          {step > 1 && (
            <button
              type="button"
              onClick={() => jumpTo(step - 1)}
              className="inline-flex min-h-12 items-center underline underline-offset-4"
            >
              {T.buttons.back}
            </button>
          )}
        </div>
      </div>
    </PageSection>
  )
}