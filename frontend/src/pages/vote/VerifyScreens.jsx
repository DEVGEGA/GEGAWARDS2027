import { useRef, useState } from 'react'
import { api } from '../../api/client.js'
import CodeInput from '../../components/ui/CodeInput.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import PrintedField from '../../components/ui/PrintedField.jsx'
import useTurnstile from '../../components/ui/useTurnstile.jsx'
import useCooldown from '../../hooks/useCooldown.js'
import { VERIFY_BY } from '../../lib/config.js'
import { copy } from '../../lib/copy.js'
import { voteCopy as V } from '../../lib/copyVote.js'
import { isEmail, isNigerianMobile, toE164 } from '../../lib/validators.js'

const N = copy.nominate

const focusOnMount = (element) => {
  if (element) element.focus()
}

function messageFor(error) {
  if (error.status === 0) return copy.errors.offline
  if (error.status === 429) return N.errors.tooMany
  if (error.message === 'security_check_failed') return 'The security check did not pass. Please try again.'
  return copy.errors.generic
}

// Verify to vote: first the contact, then the six-digit code.
export default function VerifyScreens({ expired, onVerified }) {
  const [stage, setStage] = useState('contact')
  const [contact, setContact] = useState('')
  const [code, setCode] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useCooldown()
  const lock = useRef(false)
  const turnstile = useTurnstile()

  const isSms = VERIFY_BY === 'sms'
  const contactValue = isSms ? toE164(contact) : contact.trim()

  async function sendCode() {
    if (lock.current) return
    const valid = isSms ? isNigerianMobile(contact) : isEmail(contact)
    if (!valid) {
      setFieldError(isSms ? N.errors.phone : N.errors.email)
      return
    }
    if (!turnstile.token) {
      setFormError('Please wait for the security check to finish, then try again.')
      return
    }
    lock.current = true
    setBusy(true)
    setFieldError('')
    setFormError('')
    try {
      const response = await api.requestVerification({
        channel: VERIFY_BY,
        contact: contactValue,
        turnstile_token: turnstile.token,
      })
      setCooldown(response.data?.cooldown_seconds ?? 60)
      setCode('')
      setStage('code')
    } catch (error) {
      setFormError(messageFor(error))
    } finally {
      turnstile.reset() // a token works only once
      lock.current = false
      setBusy(false)
    }
  }

  async function verify() {
    if (lock.current) return
    if (code.length !== 6) {
      setFieldError(N.errors.codeShort)
      return
    }
    lock.current = true
    setBusy(true)
    setFieldError('')
    setFormError('')
    try {
      await api.confirmVerification({ contact: contactValue, code })
      onVerified()
    } catch (error) {
      if (error.status === 422 && error.message === 'code_invalid') {
        setFieldError(N.errors.codeWrong(error.errors?.attempts_left ?? 0))
      } else if (error.status === 422 && error.message === 'code_expired') {
        setFieldError(N.errors.codeExpired)
      } else {
        setFormError(messageFor(error))
      }
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <PageSection tone="ivory" divider={false}>
      <div data-tone="paper" className="rule-all max-w-xl p-5 md:p-8">
        <h1
          key={stage}
          ref={focusOnMount}
          tabIndex={-1}
          className="font-heading text-3xl leading-tight focus:outline-none md:text-4xl"
        >
          {V.verifyHeading}
        </h1>

        {expired && (
          <p role="alert" className="text-error mt-4">
            {V.errors.expired}
          </p>
        )}

        {stage === 'contact' ? (
          <>
            <p className="mt-3">{V.verifyText}</p>
            <PrintedField
              id="vote-contact"
              className="mt-6"
              type={isSms ? 'tel' : 'email'}
              inputMode={isSms ? 'tel' : 'email'}
              autoComplete={isSms ? 'tel' : 'email'}
              label={isSms ? V.phoneLabel : V.emailLabel}
              value={contact}
              error={fieldError}
              onChange={(event) => {
                setContact(event.target.value)
                setFieldError('')
              }}
            />
            <p className="text-muted mt-4">{V.securityLine}</p>
            <PrimaryButton className="mt-6" onClick={sendCode} disabled={busy}>
              {V.sendCode}
            </PrimaryButton>
          </>
        ) : (
          <>
            <CodeInput
              id="vote-code"
              className="mt-6"
              label={`Enter the six-digit code we sent to ${contact.trim()}. It expires in 10 minutes.`}
              value={code}
              error={fieldError}
              onChange={(value) => {
                setCode(value)
                setFieldError('')
              }}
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
                  {N.buttons.resend}
                </button>
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <PrimaryButton onClick={verify} disabled={busy}>
                {V.verifyContinue}
              </PrimaryButton>
              <button
                type="button"
                onClick={() => {
                  setStage('contact')
                  setFieldError('')
                  setFormError('')
                }}
                className="inline-flex min-h-12 items-center underline underline-offset-4"
              >
                {N.buttons.back}
              </button>
            </div>
          </>
        )}

        {turnstile.widget}

        {formError && (
          <p role="alert" className="text-error mt-6">
            {formError}
          </p>
        )}
      </div>
    </PageSection>
  )
}