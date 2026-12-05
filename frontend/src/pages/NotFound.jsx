import { Link } from 'react-router'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p>This page could not be found.</p>
      <Link to="/" className="mt-6 inline-block underline">
        Return to home
      </Link>
    </main>
  )
}