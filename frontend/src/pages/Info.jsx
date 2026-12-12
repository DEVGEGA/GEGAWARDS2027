import { useEffect } from 'react'
import PageSection from '../components/ui/PageSection.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import { faq, terms } from '../lib/copyPages.js'
import { img } from '../lib/images.js'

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
        'Fairness. Public nominations, a private jury and a verified public vote, each with its own safeguards.',
        'Recognition for Ogun. The honours celebrate achievement that moves Ogun State forward.'] }],
      [{ rows: ['30 honours', '20 voting categories', '6 jurors', '23 days of public voting'] },
        { p: `Questions? Read the FAQ or write to ${EMAIL}.` }],
    ],
  },
  honours: {
    title: 'The Honours',
    intro: 'GEGA 2027 recognises 30 honours in three groups. Twenty are decided by public nominations, a jury and a public vote. Ten are conferred by the jury or by GEGA.',
    bands: [
      [{ h: 'Voting categories (20)', p: 'Anyone can nominate. The GEGA team shortlists seven nominees per category, six jurors rate them, and the public votes on the final three. The public vote alone decides the winner.' },
        { p: 'Only the 20 voting categories accept nominations.' }],
      [{ h: 'Jury-only honours (4)', p: 'Decided by the jury. These honours are not open for nomination or public vote.', rows: [
        'Elder Statesman. For a senior figure whose service has shaped Ogun State over many years.',
        'Diaspora Impact. For a member of the diaspora whose work has benefited Ogun State.',
        'Titan of the State. For a leader whose achievements stand out across the state.',
        'Person of the Year. For the individual whose contribution defined 2026 to 2027.'] }],
      [{ h: 'GEGA tributes (6)', p: 'Conferred by GEGA. These honours are not open for nomination or public vote.', rows: [
        'Shapers of Ogun. Four honours for people whose work has shaped the state.',
        'Pillar of Ogun. For a person or institution that has been a lasting foundation for Ogun State.',
        'Posthumous Honour. A tribute to a person whose contribution endures beyond their lifetime.'] }],
    ],
  },
  how: {
    title: 'How Winners Are Chosen',
    intro: 'GEGA uses three routes, so no single group decides everything and every step leaves a record.',
    bands: [
      [{ h: '01 Nominations (9 to 22 February)', p: 'Anyone can nominate a person or institution for one of the 20 voting categories. Nominations are free. Each nominator is verified and may make one nomination per category. Nominations cannot be edited once submitted.' },
        { h: '02 Shortlisting (23 February to 1 March)', p: 'The GEGA team checks every entry, merges duplicates and shortlists seven nominees per category. Any entry that is rejected keeps a recorded reason.' },
        { h: '03 Jury rating (2 to 15 March)', p: 'A jury of six rates each shortlisted nominee from one to five stars, in private. Jurors cannot see each other’s ratings and must step aside from any nominee they have a conflict of interest with. The three highest-rated nominees become the finalists.' },
        { h: '04 Public vote (17 March to 8 April)', p: 'On 17 March the three finalists in each category are announced and voting opens. Every voter is verified and may cast one vote per person in each category. The public vote alone decides the winner. Live tallies stay hidden until results night.' },
        { h: '05 Audit and seal (9 to 14 April)', p: 'Voting locks automatically. A time-stamped record of every vote is prepared for an external audit firm in a form that shows it has not been altered. Winners are announced on awards night.' }],
      [{ h: 'The other ten honours', p: 'The four jury-only honours are decided by the jury. The six GEGA tributes are conferred by GEGA.' }],
      [{ h: 'Why you can trust the vote', rows: [
        'One person, one vote per category. The system enforces this itself, not only the page.',
        'Every vote is time-stamped and sealed in a batch linked to the one before.',
        'Suspicious activity is held for review. It is never counted automatically and never deleted without a record.',
        'Every action by the GEGA team is logged.',
        'An external audit firm checks the results before they are announced.'] }],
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

      {page === 'about' && img('about-abeokuta') && (
  <img
    src={img('about-abeokuta')}
    alt="Abeokuta at golden hour, with Olumo Rock in the distance."
    width="1600"
    height="900"
    className="aspect-[16/9] max-h-[28rem] w-full object-cover"
  />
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