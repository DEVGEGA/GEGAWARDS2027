import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api/client.js'
import PageSection from '../components/ui/PageSection.jsx'
import PrimaryButton from '../components/ui/PrimaryButton.jsx'
import PrintedField from '../components/ui/PrintedField.jsx'
import useTurnstile from '../components/ui/useTurnstile.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import useResource from '../hooks/useResource.js'
import { copy } from '../lib/copy.js'
import { NextCountdown } from '../components/ui/Countdown.jsx'
import usePhases from '../hooks/usePhases.js'
import { homeStatus } from '../lib/homeStatus.js'
import { isEmail, isFilled } from '../lib/validators.js'

const EMAIL = 'hello@thegegawards.com'
const day = (iso) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Africa/Lagos' }).format(new Date(iso))
const problem = (error) => (error.status === 0 ? copy.errors.offline : copy.errors.generic)

function Frame({ title, intro, tone = 'ivory', children }) {
  usePageMeta(title, intro)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <>
      <PageSection tone="ink" divider={false}>
        <h1 className="font-heading text-4xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl">{intro}</p>}
      </PageSection>
      <PageSection tone={tone}>
        <div className="max-w-2xl">{children}</div>
      </PageSection>
    </>
  )
}

function Status({ resource }) {
  if (resource.error) {
    return (
      <div role="alert">
        <p>{problem(resource.error)}</p>
        <button type="button" onClick={resource.reload} className="min-h-12 underline">Try again</button>
      </div>
    )
  }
  return (
  <div role="status" aria-label="Loading">
    <div className="skeleton h-6 w-2/3" />
    <div className="skeleton mt-3 h-6 w-1/2" />
    <div className="skeleton mt-3 h-24 w-full" />
  </div>
)
}

function News() {
  const news = useResource('news', api.getNews)
  return (
    <Frame title="News">
      {!news.data ? <Status resource={news} /> : news.data.length === 0 ? (
        <p>No announcements yet. The first will follow the soft launch on 26 January 2027.</p>
      ) : (
        <ul>
          {news.data.map((item) => (
            <li key={item.slug} className="rule-b">
              <Link to={`/news/${item.slug}`} className="block py-4">
                {item.image && (
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    width="320"
                    height="180"
                    className="mb-3 aspect-video w-full max-w-sm object-cover"
                  />
                )}
                <span className="text-muted block">{day(item.published_at)}</span>
                <span className="font-heading text-xl">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  )
}

function Article() {
  const { slug } = useParams()
  const load = useCallback(() => api.getNewsArticle(slug), [slug])
  const article = useResource(`news-${slug}`, load)
  const data = article.data
  const missing = article.error?.status === 404
  return (
    <Frame title={data?.title ?? 'News'}>
      {missing ? <p>This page could not be found.</p> : !data ? <Status resource={article} /> : (
        <>
          {data.image && (
            <img
              src={data.image}
              alt=""
              width="1200"
              height="675"
              className="mb-6 aspect-video w-full object-cover"
            />
          )}
          {data.body && <p className="whitespace-pre-line">{data.body}</p>}
          <p className="text-muted mt-6">Published {day(data.published_at)}.</p>
        </>
      )}
      <Link to="/news" className="mt-6 inline-block min-h-12 py-3 underline">All news</Link>
    </Frame>
  )
}

function NomineesNotice() {
  const { data: phases } = usePhases()
  const status = homeStatus(phases)
  return (
    <>
      <p className="font-heading text-2xl">{status.line}</p>
      {status.actions[0] && (
        <Link to={status.actions[0].to} className="mt-6 inline-block min-h-12 py-3 underline">
          {status.actions[0].label}
        </Link>
      )}
      {status.stage === 'nominations' && <NextCountdown className="mt-8" />}
    </>
  )
}

function Nominees() {
  const list = useResource('nominees', api.getNominees)
  const open = list.data?.length > 0
  return (
    <Frame title={open ? 'The finalists' : 'Nominees'}>
      {!list.data ? <Status resource={list} /> : !open ? (
        <>
          <NomineesNotice />
          
        </>
      ) : (
        <>
          <p>Three finalists in each of the 20 categories. Finalists appear in random order.</p>
          {list.data.map((category) => (
            <section key={category.id} className="mt-8">
              <h2 className="font-heading text-xl">{category.name}</h2>
              <ul>
                {category.finalists.map((person) => (
                  <li key={person.id} className="rule-b flex gap-4 py-3">
                    {person.image && (
                      <img
                        src={person.image}
                        alt=""
                        loading="lazy"
                        width="72"
                        height="90"
                        className="h-[90px] w-[72px] shrink-0 object-cover grayscale"
                        style={{ borderRadius: '999px 999px 0 0' }}
                      />
                    )}
                    <div>
                      <strong className="block">{person.name}</strong>
                      <span className="block">
                        {[person.role, person.organisation].filter(Boolean).join(', ')}
                      </span>
                      <span className="text-muted block">{person.citation}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </Frame>
  )
}

function Results() {
  const results = useResource('results', api.getResults)
  const data = results.data
  return (
    <Frame title="Results">
      {!data ? <Status resource={results} /> : data.status === 'published' ? (
        <>
          <h2 className="font-heading text-2xl">The winners of GEGA 2027</h2>
          <ul>
            {data.winners.map((row) => (
              <li key={row.category} className="rule-b flex gap-4 py-4">
                {row.image && (
                  <img
                    src={row.image}
                    alt=""
                    loading="lazy"
                    width="72"
                    height="90"
                    className="h-[90px] w-[72px] shrink-0 object-cover grayscale"
                    style={{ borderRadius: '999px 999px 0 0' }}
                  />
                )}
                <div>
                  <span className="text-muted block">{row.category}</span>
                  <strong className="block">{row.winner}</strong>
                  <span>{row.organisation}</span>
                </div>
              </li>
            ))}
          </ul>
          {data.tributes?.length > 0 && (
            <section className="mt-10">
              <h2 className="font-heading text-2xl">GEGA Tributes</h2>
              <p className="text-muted">Conferred by GEGA. These are not voted or judged.</p>
              <ul>
                {data.tributes.map((row) => (
                  <li key={`${row.honour}-${row.name}`} className="rule-b py-4">
                    <span className="text-muted block">{row.honour}</span>
                    <strong className="block">{row.name}</strong>
                    <span>{row.citation}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Link to="/how-winners-are-chosen" className="mt-6 inline-block py-3 underline">
            How the results were checked
          </Link>
        </>
      ) : (
        <p>
          {data.status === 'auditing'
            ? 'Voting is closed. The results are being audited before they are announced.'
            : 'Results will be published on awards night, 24 April 2027.'}
        </p>
      )}
    </Frame>
  )
}

const EMPTY = { name: '', email: '', subject: 'Nominations', message: '' }

function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle')
  const [failure, setFailure] = useState('')
  const turnstile = useTurnstile()

  const field = (key) => ({
    id: key,
    value: form[key],
    error: errors[key],
    onChange: (event) => setForm({ ...form, [key]: event.target.value }),
  })

  async function submit(event) {
    event.preventDefault()
    if (state === 'sending') return
    const found = {}
    if (!isFilled(form.name)) found.name = 'Enter your full name.'
    if (!isEmail(form.email)) found.email = 'Enter a valid email address.'
    if (!isFilled(form.message)) found.message = 'Enter your message.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    if (!turnstile.token) {
      setFailure('Please wait for the security check to finish, then try again.')
      return
    }
    setState('sending')
    setFailure('')
    try {
      await api.sendContact({ ...form, turnstile_token: turnstile.token })
      setState('sent')
    } catch (error) {
      setState('idle')
      setFailure(error.status === 0
        ? copy.errors.offline
        : `We could not send your message. Please try again, or write to ${EMAIL}.`)
      turnstile.reset() // a token works only once
    }
  }

  return (
    <Frame title="Contact GEGA" tone="paper" intro="Questions about nominations, voting, partnerships or media? Write to us and we will reply by email.">
      {state === 'sent' ? (
        <p role="status">Thank you. Your message has been received. We will reply by email.</p>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-6">
          <PrintedField label="Your name" autoComplete="name" maxLength={100} {...field('name')} />
          <PrintedField label="Your email address" type="email" autoComplete="email" maxLength={150} {...field('email')} />
          <PrintedField label="Subject" as="select" {...field('subject')}>
            {['Nominations', 'Voting', 'Partnerships', 'Media', 'Other'].map((s) => <option key={s}>{s}</option>)}
          </PrintedField>
          <PrintedField label="Your message" as="textarea" maxLength={2000} {...field('message')} />
          <p className="text-muted">We use a security check to keep out automated messages.</p>
          {turnstile.widget}
          {failure && <p role="alert" className="text-error">{failure}</p>}
          <PrimaryButton type="submit" disabled={state === 'sending'}>Send message</PrimaryButton>
        </form>
      )}
      <p className="mt-10">Email: <a href={`mailto:${EMAIL}`} className="underline">{EMAIL}</a></p>
      <p>Website: thegegawards.com</p>
    </Frame>
  )
}

const PAGES = { news: News, article: Article, nominees: Nominees, results: Results, contact: Contact }

export default function Live({ page }) {
  const Page = PAGES[page]
  return <Page key={page} />
}