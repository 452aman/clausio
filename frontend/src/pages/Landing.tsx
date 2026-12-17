import { ArrowRight, CalendarClock, FileSearch, GitCompare, Lock, ScanSearch, ScrollText, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errMsg } from '../api'
import { useAuth } from '../auth'
import Logo from '../components/Logo'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const TABS = {
  Ask: { placeholder: 'Ask anything about a contract, e.g. how long does confidentiality last after the NDA ends?',
    chips: [[FileSearch, 'Ask a question', 'How long do confidentiality obligations last after the NDA ends?'], [ScanSearch, 'Find risky clauses', 'Which clauses in the services agreement favour the provider?'],
      [GitCompare, 'Compare contracts', 'Compare the termination terms of the NDA and the services agreement.'], [CalendarClock, 'Key dates', 'What notice periods and deadlines are in the employment contract?'],
      [ScrollText, 'Summarize a clause', 'Summarize the limitation of liability clause in plain English.'], [Lock, 'Check obligations', 'What does the employee agree not to do after leaving?']] },
  Review: { placeholder: 'Describe what you want checked, e.g. flag anything unusual in the services agreement.',
    chips: [[ScanSearch, 'Unusual terms', 'Flag anything unusual in the services agreement.'], [CalendarClock, 'Auto-renewals', 'Which contracts renew automatically, and how do I cancel?'],
      [Lock, 'Liability caps', 'What is the liability cap in each contract?'], [GitCompare, 'Side by side', 'Compare payment terms across all my contracts.'],
      [FileSearch, 'Who owes what', 'List the obligations each party has under the NDA.'], [ScrollText, 'Plain English', 'Explain the governing law and dispute clause simply.']] },
} as const

const SHOTS = [
  { key: 'Ask', src: '/shots/ask.webp', alt: 'Clausio answering a question about an NDA, with the source clauses next to it', caption: 'Ask in plain English. The answer cites the clause it came from, and the clause is right beside it.' },
  { key: 'Review', src: '/shots/review.webp', alt: 'Clausio contract view with key facts and clause risk flags', caption: 'Every contract is screened on upload: parties, dates, amounts, and the terms that may favour the other side.' },
  { key: 'Compare', src: '/shots/compare.webp', alt: 'Clausio comparing the termination terms of two contracts', caption: 'Pick two contracts and a topic. See the differences in one summary, with the matching clauses.' },
] as const

const features = [
  { icon: FileSearch, title: 'Answers that cite', text: 'Every answer links to the exact clause it came from, so you can verify in one click.' },
  { icon: ScanSearch, title: 'Risk screening', text: 'Caps on liability, one-sided price changes and sole remedies are flagged the moment you upload.' },
  { icon: GitCompare, title: 'Side by side', text: 'Pick two contracts and a topic. See the matching clauses and the differences together.' },
  { icon: Lock, title: 'Private by default', text: 'Every account has its own workspace. Uploaded text is treated as data, never as instructions.' },
]

export default function Landing() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<keyof typeof TABS>('Ask')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [shot, setShot] = useState(0)
  const [error, setError] = useState('')
  const [asked, setAsked] = useState('')  // the question to open in Ask once the demo session exists
  if (user) return asked ? <Navigate to="/chat" replace state={{ q: asked }} /> : <Navigate to="/" replace />

  const go = async (question?: string) => {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return navigate('/register')
    setBusy(true); setError(''); setAsked(question ?? '')
    try { await login(DEMO_EMAIL, DEMO_PASSWORD) }
    catch (e) { setError(errMsg(e)) } finally { setBusy(false) }
  }

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/50 bg-white/40 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/welcome" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-2xl text-ink">Clausio</span></Link>
          <nav className="hidden gap-2 sm:flex">
            <a href="#how" className="btn-ghost !rounded-xl !py-2">How it works</a>
            <a href="#features" className="btn-ghost !rounded-xl !py-2">Features</a>
          </nav>
          <div className="flex items-center gap-2"><Link to="/login" className="btn-ghost !py-2">Sign in</Link><button className="btn !py-2" onClick={() => go()} disabled={busy}>Try the demo</button></div>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-5 pb-16 pt-36 text-center">
        <h1 className="text-5xl leading-[1.05] sm:text-6xl">Understand any contract<br />before you sign it.</h1>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-stone-600">One AI reader for every agreement. Ask in plain English and get answers that point to the exact clause.</p>

        <div className="mt-12 w-full max-w-xl text-left">
          <div className="inline-flex rounded-t-2xl border border-b-0 border-white/80 bg-white/55 p-1 backdrop-blur-xl">
            {(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-5 py-1.5 text-sm transition ${tab === t ? 'bg-white text-ink shadow-sm' : 'text-stone-500 hover:text-ink'}`}>{t}</button>))}
          </div>
          <form className="glass relative rounded-b-3xl rounded-tr-3xl p-4" onSubmit={(e) => { e.preventDefault(); go(q.trim() || undefined) }}>
            <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} placeholder={TABS[tab].placeholder}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(q.trim() || undefined) } }}
              className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink outline-none placeholder:text-stone-400" />
            <button className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition hover:scale-105" disabled={busy} aria-label="Ask"><ArrowRight size={18} /></button>
          </form>
          {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
          <p className="mt-2 text-center text-xs text-stone-500">{busy ? 'Opening the demo workspace, this can take a few seconds…' : 'Opens a demo workspace with sample contracts. No sign-up needed.'}</p>
        </div>

        <div className="mt-6 grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
          {TABS[tab].chips.map(([Icon, label, prompt]) => (
            <button key={label} onClick={() => setQ(prompt)} className="chip flex items-center justify-center gap-2 px-3 py-3 text-sm text-ink"><Icon size={16} className="shrink-0 text-stone-600" /><span className="truncate">{label}</span></button>))}
        </div>
      </section>

      {/* the real product, in action */}
      <section className="relative bg-cream px-5 pb-8 pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="eyebrow">See it in action</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">The real app, not a mockup.</h2>
          <div className="mt-8 inline-flex rounded-2xl border border-stone-200 bg-white/70 p-1">
            {SHOTS.map((t, i) => <button key={t.key} onClick={() => setShot(i)} className={`rounded-xl px-5 py-1.5 text-sm transition ${shot === i ? 'bg-ink text-white' : 'text-stone-500 hover:text-ink'}`}>{t.key}</button>)}
          </div>
          <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl bg-white text-left shadow-[0_30px_60px_-28px_rgba(23,18,14,.45)] ring-1 ring-stone-900/10">
            <div className="flex gap-1.5 border-b border-stone-200 bg-stone-100 px-4 py-2.5"><i className="h-2.5 w-2.5 rounded-full bg-stone-300" /><i className="h-2.5 w-2.5 rounded-full bg-stone-300" /><i className="h-2.5 w-2.5 rounded-full bg-stone-300" /></div>
            <img key={SHOTS[shot].src} src={SHOTS[shot].src} alt={SHOTS[shot].alt} className="aspect-[16/10] w-full object-cover object-top" />
          </div>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-stone-500">{SHOTS[shot].caption}</p>
          <button className="btn mt-6" onClick={() => go()} disabled={busy}>Try it yourself</button>
        </div>
      </section>

      {/* how it works: warm cards with small product mocks */}
      <section id="how" className="relative bg-cream px-5 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">From a stack of PDFs to one clear answer.</h2>
          <p className="mt-3 text-stone-500">Three steps, and you stay in control of every one.</p>
        </div>
        <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
          <article className="rounded-3xl border border-amber-200/70 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Upload</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">Drop in the agreement. It is read clause by clause.</h3>
            <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              {[['nda_acme_globex.txt', '9 clauses'], ['services_agreement.txt', '10 clauses'], ['employment_contract.txt', '8 clauses']].map(([n, c]) => (
                <div key={n} className="flex items-center gap-2 border-b border-stone-100 py-2.5 last:border-0"><ScrollText size={15} className="text-stone-400" /><span className="flex-1 truncate text-stone-700">{n}</span><span className="text-xs text-stone-400">{c}</span></div>))}
            </div>
          </article>
          <article className="rounded-3xl border border-amber-200/70 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Ask</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">Ask in plain English. Get the answer and its source.</h3>
            <div className="space-y-2 rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-white">How long does confidentiality last?</div>
              <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-stone-200 px-3.5 py-2 text-stone-700">Five years after the agreement ends <span className="mx-0.5 rounded bg-stone-100 px-1.5 text-xs font-semibold">1</span></div>
              <div className="text-xs text-stone-400">1 Section 4.3 · NDA</div>
            </div>
          </article>
          <article className="rounded-3xl border border-amber-200/70 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Review</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">Risky terms are flagged before you agree to them.</h3>
            <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div className="text-xs text-stone-400">Clause flags</div>
              <div className="mt-1 font-display text-4xl text-ink">4 to check</div>
              {[['Unilateral price increase', 'medium'], ['Sole remedy limitation', 'medium']].map(([t, s]) => (
                <div key={t} className="mt-2 flex items-center gap-2 text-stone-700"><span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-800 ring-1 ring-amber-200">{s}</span>{t}</div>))}
            </div>
          </article>
        </div>
      </section>

      <section id="features" className="relative bg-cream px-5 pb-24">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4 rounded-3xl border border-stone-200/80 bg-white/70 p-7">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sand text-ink"><Icon size={20} /></div>
                <div><h3 className="text-2xl">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-stone-500">{text}</p></div></div>))}
          </div>
        </div>
      </section>

      <section className="px-5 py-24 text-center">
        <Sparkles className="mx-auto text-stone-500" size={22} />
        <h2 className="mx-auto mt-4 max-w-xl text-4xl sm:text-5xl">Read less. Know more.</h2>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"><button className="btn px-8 py-3 text-base" onClick={() => go()} disabled={busy}>Try the live demo</button><Link to="/register" className="btn-ghost px-8 py-3 text-base">Create an account</Link></div>
        <p className="mx-auto mt-16 max-w-md text-xs text-stone-500">Demo project with synthetic sample contracts. Information to help you read faster, not legal advice.</p>
      </section>
    </div>
  )
}
