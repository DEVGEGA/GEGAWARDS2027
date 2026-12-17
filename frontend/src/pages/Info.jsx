import { useEffect } from 'react'
import PageSection from '../components/ui/PageSection.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import { faq, terms } from '../lib/copyPages.js'
import { img } from '../lib/images.js'
import { GROUPS, JURY_HONOURS, STAGES, TRIBUTES } from '../lib/process.js'

const EMAIL = 'hello@thegegawards.com'

// Removes the deck's bracketed editor notes.
const clean = (text) => text.replace(/\s*\[[^\]]*\]/g, '').trim()

function withMail(text) {
  return text.split(EMAIL).flatMap((part, i) =>
    i === 0
      ? [part]
      : [<a key={i} href={`mailto:${EMAIL}`} className="underline break-all">{EMAIL}</a>, part],
  )
}

const legal = terms
  .filter((t) => t.heading !== 'Where it is stored')
  .map((t) => ({
    h: t.heading,
    p: t.heading === 'Privacy notice: who we are'
      ? `GEGA is responsible for your personal data. Contact: ${EMAIL}.`
      : clean(t.body),
  }))

const PAGES = {
  about: {
    title: 'About GEGA',
    intro: 'The Gateway Excellence & Governance Awards (GEGA) honour the people and institutions moving Ogun State forward, from public service and social impact to business, industry and the creative economy.',
    bands: [
      [{ p: 'The first edition, themed Genesis to Excellence, runs over a two-day weekend in Abeokuta in April 2027 and recognises 30 honours.' },
        { h: 'Why Genesis to Excellence', p: 'Genesis marks a beginning. This first edition sets the standard for how Ogun State recognises excellence: openly, fairly and with a record anyone can check.' }],
      [{ h: 'What we stand for', rows: [
        'Credibility. Every step from nomination to result is recorded and open to audit.',
        'Fairness. Public nominations, an independent jury and a verified public vote.',
        'Recognition for Ogun. The honours celebrate achievement that moves Ogun State forward.'] }],
      [{ rows: ['30 honours', '20 voting categories', '23 days of public voting'] },
        { p: `Questions? Read the FAQ or write to ${EMAIL}.` }],
    ],
  },
  honours: {
    title: 'The Honours',
    intro: 'GEGA 2027 recognises 30 honours: 20 decided by public vote, 4 decided by the jury, and 6 tributes conferred by GEGA.',
    bands: [
      [{ h: 'Voting categories (20)', p: 'Anyone can nominate. The public vote decides the winner.' },
        ...GROUPS.map(([h, names]) => ({ h, rows: names }))],
      [{ h: 'Jury honours (4)', p: 'You can nominate for these. The jury decides, and there is no public vote.',
        rows: JURY_HONOURS.map(([name, text]) => `${name}. ${text}`) }],
      [{ h: 'GEGA tributes (6)', p: 'Conferred by GEGA. These honours are never nominated or voted.',
        rows: TRIBUTES.map(([name, text]) => `${name}. ${text}`) }],
    ],
  },
  how: {
    title: 'How Winners Are Chosen',
    intro: 'Five stages, each with its dates.',
    bands: [
      STAGES.map(([name, dates, line]) => ({ h: `${name} · ${dates}`, p: line })),
      [{ h: 'Why you can trust the vote', rows: [
        'One vote per email address and one per phone number, in each category.',
        'Every vote is time-stamped and sealed in a batch linked to the one before, so any change would be detected.',
        'Suspicious votes are held for review, never counted automatically.',
        'Our audit partners check the results before awards night.'] }],
    ],
  },
  partners: {
    title: 'Partners & Media',
    intro: 'GEGA is made possible by organisations that share its commitment to recognising excellence in Ogun State.',
    bands: [
      [{ h: 'Become a partner', p: `To discuss partnership, write to ${EMAIL}.` }],
      [{ h: 'Media', p: `Press enquiries: ${EMAIL}.` }],
    ],
  },
  faq: { title: 'FAQ', intro: 'Answers about nominations, voting and awards night.', bands: [] },
  terms: { title: 'Terms & Privacy', intro: 'Consent version 1.0.', bands: [legal] },
}

export default function Info({ page }) {
  const { title, intro, bands } = PAGES[page]
  usePageMeta(title, intro)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  return (
    <>
      <PageSection tone="ink" divider={false}>
        <h1 className="font-heading text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl">{intro}</p>
      </PageSection>
      {page === 'about' && img('about-abeokuta') && (
        <img
          src={img('about-abeokuta')}
          alt="Abeokuta at golden hour, with Olumo Rock in the distance."
          width="1600"
          height="900"
          className="aspect-[16/9] max-h-[28rem] w-full object-cover"
        />
      )}
      {page === 'faq' && (
        <PageSection tone="ivory">
          <div className="max-w-2xl">
            {faq.map(({ q, a }) => (
              <details key={q} className="rule-b">
                <summary className="min-h-12 cursor-pointer py-4 font-bold">{q}</summary>
                <p className="pb-4">{withMail(clean(a))}</p>
              </details>
            ))}
          </div>
        </PageSection>
      )}
      {bands.map((blocks, i) => (
        <PageSection key={`${page}-${i}`} tone={i % 2 ? 'paper' : 'ivory'}>
          <div className="max-w-2xl space-y-8">
            {blocks.map(({ h, p, rows }, j) => (
              <div key={j}>
                {h && <h2 className="font-heading text-xl">{h}</h2>}
                {p && <p className="mt-2">{withMail(p)}</p>}
                {rows && (
                  <ul className="mt-2">
                    {rows.map((row) => <li key={row} className="rule-b py-3">{row}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </PageSection>
      ))}
    </>
  )
}