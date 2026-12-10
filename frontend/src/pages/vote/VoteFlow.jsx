import { useState } from 'react'
import { api } from '../../api/client.js'
import PageSection from '../../components/ui/PageSection.jsx'
import useResource from '../../hooks/useResource.js'
import { copy } from '../../lib/copy.js'
import BallotOverview from './BallotOverview.jsx'
import CategoryScreen from './CategoryScreen.jsx'
import Sealed from './Sealed.jsx'
import VerifyScreens from './VerifyScreens.jsx'

// The whole voting journey. The server decides who is signed in: a 401 from the
// ballot means "verify first"; otherwise the ballot says which categories are done.
export default function VoteFlow() {
  const { data: ballot, error, reload } = useResource('ballot', api.getBallot)
  const [screen, setScreen] = useState('ballot') // 'ballot' | 'category' | 'sealed'
  const [categoryId, setCategoryId] = useState(null)
  const [notice, setNotice] = useState('')
  const [expired, setExpired] = useState(false)

  if (expired || error?.status === 401) {
    return (
      <VerifyScreens
        expired={expired}
        onVerified={() => {
          setExpired(false)
          reload()
        }}
      />
    )
  }

  if (!ballot) {
    return (
      <PageSection tone="ink" divider={false}>
        {error ? <p>{copy.errors.generic}</p> : <div className="min-h-[24rem]" />}
      </PageSection>
    )
  }

  const categories = ballot.categories
  const votedCount = categories.filter((category) => category.voted).length

  function open(id) {
    setNotice('')
    setCategoryId(id)
    setScreen('category')
  }

  function continueVoting() {
    const next = categories.find((category) => !category.voted)
    if (next) open(next.id)
  }

  // After a vote (or a 409), move to the next category that is still open.
  function handleVoted(votedId, message) {
    setNotice(message)
    const next =
      categories.find((category) => !category.voted && category.id > votedId) ??
      categories.find((category) => !category.voted && category.id !== votedId)
    reload()
    if (next) {
      setCategoryId(next.id)
      setScreen('category')
    } else {
      setScreen('sealed')
    }
  }

  const current = categories.find((category) => category.id === categoryId)

  return (
    <>
      <div className="sr-only" role="status" aria-live="polite">
        {notice}
      </div>

      {screen === 'category' && current && (
        <CategoryScreen
          key={current.id}
          ballot={ballot}
          category={current}
          position={categories.indexOf(current) + 1}
          votedCount={votedCount}
          notice={notice}
          onVoted={handleVoted}
          onExpired={() => setExpired(true)}
          onBack={() => setScreen('ballot')}
        />
      )}

      {screen === 'sealed' && (
        <Sealed total={categories.length} votedCount={votedCount} onContinue={continueVoting} />
      )}

      {(screen === 'ballot' || (screen === 'category' && !current)) && (
        <BallotOverview
          ballot={ballot}
          votedCount={votedCount}
          notice={notice}
          onOpen={open}
          onContinue={continueVoting}
          onFinish={() => setScreen('sealed')}
        />
      )}
    </>
  )
}