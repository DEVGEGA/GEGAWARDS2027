const FRAMES = [
  { label: '375 px (phone)', width: 375 },
  { label: '1280 px (desktop)', width: 1280 },
]

// Each frame is an iframe, so it has a real window width and the layouts
// respond exactly as they would on a phone and on a desktop.
export default function DevComponents() {
  return (
    <main data-tone="paper" className="min-h-screen px-5 py-8">
      <h1 className="font-heading text-3xl leading-tight">Component review</h1>
      <p className="text-muted mt-2">
        Hidden page. Every component in every state, at two real widths.
      </p>
      {FRAMES.map((frame) => (
        <section key={frame.width} className="mt-10">
          <h2 className="text-sm tracking-[0.16em] uppercase">{frame.label}</h2>
          <div className="mt-3 overflow-x-auto">
            <iframe
              title={`Specimens at ${frame.label}`}
              src="/dev/components/specimens"
              width={frame.width}
              height="1600"
              className="rule-all block max-w-none bg-paper"
            />
          </div>
        </section>
      ))}
    </main>
  )
}