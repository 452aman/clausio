import { ArrowRight, ChevronDown, ChevronRight, FileSearch, FileText, GitCompare, Lock, Mail, Paperclip, Quote, ScanSearch, ShieldCheck, Sparkles, Split, UserCheck, UploadCloud } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errMsg } from '../api'
import { useAuth } from '../auth'
import Logo from '../components/Logo'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const SHOTS = [
  { key: 'Ask', src: '/shots/ask.webp', alt: 'Clausio answering a question about an NDA, with the source clauses beside it' },
  { key: 'Review', src: '/shots/review.webp', alt: 'Clausio contract view with key facts and clause risk flags' },
  { key: 'Compare', src: '/shots/compare.webp', alt: 'Clausio comparing the termination terms of two contracts' },
] as const

const approach = [
  { icon: UploadCloud, title: 'Upload', sub: 'Add agreements' },
  { icon: Split, title: 'Parse', sub: 'Split by clause' },
  { icon: FileSearch, title: 'Retrieve', sub: 'Find the right text' },
  { icon: ScanSearch, title: 'Screen', sub: 'Flag risky terms' },
  { icon: Quote, title: 'Cite', sub: 'Point to the source' },
]
const capabilities = [
  { icon: Quote, title: 'Citations', text: 'Every answer links to the exact clause it came from, so you can verify it in one click.' },
  { icon: ShieldCheck, title: 'Risk screening', text: 'One-sided price changes, sole remedies and missing liability caps are flagged on upload.' },
  { icon: GitCompare, title: 'Comparison', text: 'Pick two contracts and a topic. See the matching clauses and the differences side by side.' },
  { icon: Lock, title: 'Privacy', text: 'Each account has its own workspace. Uploaded text is treated as data, never as instructions.' },
]
const pipeline = [
  { icon: FileText, label: 'Contract' },
  { icon: Split, label: 'Clause parsing' },
  { icon: FileSearch, label: 'Hybrid retrieval' },
  { icon: Quote, label: 'Cited answer' },
  { icon: UserCheck, label: 'Your review' },
]

function HeroDiagram() {
  const lp = ['M250 104 C330 104 330 196 412 196', 'M250 176 C330 176 330 196 412 196', 'M250 248 C330 248 330 196 412 196']
  const rp = ['M588 196 C668 196 668 124 750 124', 'M588 196 C668 196 668 236 750 236']
  return (
    <div className="relative mx-auto hidden h-[380px] w-[1000px] max-w-full text-left min-[1060px]:block" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 380" fill="none">
        <defs><linearGradient id="ln" x1="0" x2="1"><stop stopColor="#2563eb" /><stop offset="1" stopColor="#14b8a6" /></linearGradient></defs>
        {[...lp, ...rp].map((d, i) => <path key={i} d={d} stroke="url(#ln)" strokeWidth="2.2" strokeLinecap="round" />)}
        {[104, 176, 248].map((y) => <circle key={y} cx="250" cy={y} r="5.5" fill="#fff" stroke="#2563eb" strokeWidth="3" />)}
        {[124, 236].map((y) => <circle key={y} cx="750" cy={y} r="5.5" fill="#fff" stroke="#14b8a6" strokeWidth="3" />)}
        {[...lp, ...rp].map((d, i) => <circle key={`m${i}`} r="3.2" fill="#2563eb"><animateMotion dur={`${3 + i * 0.4}s`} repeatCount="indefinite" path={d} /></circle>)}
      </svg>

      <div className="card absolute left-0 top-[16px] h-[330px] w-[250px] p-5">
        <div className="font-display text-[15px] font-bold text-ink">Your contracts</div>
        {[['NDA', 'Confidentiality'], ['Services agreement', 'Fees and SLAs'], ['Employment contract', 'Notice and terms']].map(([t, s]) => (
          <div key={t} className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#e9efff] text-blue-600"><FileText size={18} /></span>
            <div className="min-w-0"><div className="truncate text-[13px] font-semibold text-ink">{t}</div><div className="text-xs text-slate-500">{s}</div></div>
          </div>))}
        <div className="mt-4 text-xs text-slate-400">PDF · DOCX · TXT</div>
      </div>

      {/* tilted glass stack, the "engine" */}
      <div className="absolute left-[405px] top-[56px] h-[290px] w-[190px]" style={{ perspective: 900 }}>
        {[{ y: 150, c: 'from-blue-500 to-indigo-500' }, { y: 100, c: 'from-cyan-300 to-sky-400' }, { y: 50, c: 'from-white to-sky-100' }].map((s, i) => (
          <div key={i} className={`absolute left-0 h-[120px] w-[190px] rounded-2xl border border-white/80 bg-gradient-to-br ${s.c} shadow-[0_30px_40px_-24px_rgba(25,25,112,.55)]`}
            style={{ top: s.y, transform: 'rotateX(58deg) rotateZ(-38deg)' }} />))}
        <div className="absolute left-1/2 top-[8px] -translate-x-1/2 whitespace-nowrap rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[.14em] text-blue-700 shadow-sm">Clausio engine</div>
      </div>

      <div className="card absolute right-0 top-[40px] h-[290px] w-[250px] p-5">
        <div className="font-display text-[15px] font-bold text-ink">What you get</div>
        {[{ I: Quote, t: 'Cited answers', s: 'Each answer points to its clause' }, { I: ShieldCheck, t: 'Flagged risks', s: 'Unusual terms found on upload' }].map(({ I, t, s }) => (
          <div key={t} className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#dff6f1] text-teal-600"><I size={20} /></span>
            <div><div className="text-[13px] font-semibold text-ink">{t}</div><div className="text-xs leading-snug text-slate-500">{s}</div></div>
          </div>))}
        <div className="mt-4 text-xs text-slate-400">Reviewed by you before you rely on it</div>
      </div>
    </div>
  )
}

export default function Landing() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [asked, setAsked] = useState('')
  const [q, setQ] = useState('')
  const [shot, setShot] = useState(0)
  if (user) return asked ? <Navigate to="/chat" replace state={{ q: asked }} /> : <Navigate to="/" replace />

  const go = async (question?: string) => {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return navigate('/register')
    setBusy(true); setError(''); setAsked(question ?? '')
    try { await login(DEMO_EMAIL, DEMO_PASSWORD) } catch (e) { setError(errMsg(e)); setAsked('') } finally { setBusy(false) }
  }

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-white px-5 py-2.5 shadow-[0_10px_40px_-18px_rgba(25,25,112,0.35)]">
          <Link to="/welcome" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-xl font-bold text-ink">Clausio</span></Link>
          <nav className="hidden gap-8 text-sm font-medium text-slate-600 md:flex"><a href="#approach" className="hover:text-navy-900">Approach</a><a href="#capabilities" className="hover:text-navy-900">Capabilities</a><a href="#how" className="hover:text-navy-900">How it works</a><a href="#product" className="hover:text-navy-900">Product</a></nav>
          <div className="flex items-center gap-2"><Link to="/login" className="hidden px-3 text-sm font-medium text-slate-600 hover:text-navy-900 sm:block">Sign in</Link><button className="btn !py-2" onClick={() => go()} disabled={busy}>Try the demo</button></div>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-40 text-center">
        <p className="eyebrow">Clausio</p>
        <h1 className="mx-auto mt-4 max-w-4xl text-4xl leading-[1.1] sm:text-6xl">Understand any contract before you sign it.</h1>
        <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-slate-600">Software that reads agreements clause by clause, so every answer points to the exact text it came from.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button className="btn px-8 py-3 text-base" onClick={() => go()} disabled={busy}>{busy ? 'Opening the demo…' : 'Try the demo'}</button>
          <a href="#how" className="btn-ghost px-8 py-3 text-base">See how it works</a>
        </div>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
        <div className="mt-16"><HeroDiagram /></div>
        <div className="mx-auto mt-6 grid max-w-md gap-3 min-[1060px]:hidden">
          {['Upload your contracts', 'Clausio reads them clause by clause', 'Get cited answers and flagged risks'].map((t, i) => <div key={t} className="card flex items-center gap-3 p-4 text-left text-sm font-medium text-ink"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">{i + 1}</span>{t}</div>)}
        </div>
      </section>

      {/* approach: connected medallions */}
      <section id="approach" className="mx-auto max-w-6xl px-5 py-24">
        <p className="eyebrow">Our approach</p>
        <h2 className="mt-3 max-w-2xl text-3xl sm:text-5xl">Reading a contract takes more than a chatbot.</h2>
        <div className="mt-14 flex flex-col items-stretch gap-8 md:flex-row md:items-start md:gap-0">
          {approach.map(({ icon: Icon, title, sub }, i) => (
            <div key={title} className="flex flex-1 items-start">
              <div className="flex w-full flex-col items-center text-center md:w-auto md:flex-none">
                <div className="grid h-24 w-24 place-items-center rounded-full" style={{ background: `radial-gradient(circle, ${i < 2 ? '#e4e8ff' : i < 4 ? '#d9f2fb' : '#d8f4ec'} 40%, transparent 72%)` }}>
                  <span className={`grid h-14 w-14 place-items-center rounded-full border bg-white ${i < 2 ? 'border-indigo-200 text-indigo-600' : i < 4 ? 'border-cyan-200 text-cyan-600' : 'border-teal-200 text-teal-600'}`}><Icon size={22} /></span>
                </div>
                <span className={`mt-1 h-3 w-px border-l border-dashed ${i < 3 ? 'border-blue-400' : 'border-teal-400'}`} />
                <span className={`h-2 w-2 rounded-full ${i < 3 ? 'bg-blue-500' : 'bg-teal-500'}`} />
                <div className="mt-3 font-display text-[17px] font-bold text-ink">{title}</div>
                <div className="text-sm text-slate-500">{sub}</div>
              </div>
              {i < approach.length - 1 && <div className="mt-12 hidden h-px min-w-6 flex-1 items-center md:flex" style={{ background: 'linear-gradient(90deg,#2563eb,#14b8a6)' }}><ChevronRight size={16} className="-ml-2 translate-x-1/2 text-blue-500" /></div>}
            </div>))}
        </div>
      </section>

      {/* capabilities: hairline grid with line icons */}
      <section id="capabilities" className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Capabilities</p><h2 className="mt-3 max-w-xl text-3xl sm:text-5xl">Four things every contract review needs.</h2></div>
          <a href="#product" className="btn-ghost">See it in action</a>
        </div>
        <div className="mt-12 grid overflow-hidden rounded-sm border border-slate-200 bg-white/60 sm:grid-cols-2">
          {capabilities.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className={`p-8 ${i % 2 === 0 ? 'sm:border-r' : ''} ${i < 2 ? 'border-b' : ''} border-slate-200`}>
              <Icon size={26} strokeWidth={1.5} className={i % 2 ? 'text-teal-500' : 'text-blue-500'} />
              <h3 className="mt-4 text-2xl">{title}</h3><p className="mt-2 max-w-md leading-relaxed text-slate-600">{text}</p>
            </div>))}
        </div>
      </section>

      {/* pipeline: numbered steps */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Why Clausio</p><h2 className="mt-3 max-w-xl text-3xl sm:text-5xl">From a contract to an answer you can check.</h2></div>
          <button className="btn-ghost" onClick={() => go()} disabled={busy}>Try the demo</button>
        </div>
        <div className="relative mt-16">
          <div className="grid gap-8 md:grid-cols-5 md:gap-4">
            {pipeline.map(({ icon: Icon, label }, i) => (
              <div key={label} className="relative flex flex-col items-center text-center md:h-[calc(330px-var(--mt))] md:[margin-top:var(--mt)]" style={{ ['--mt' as string]: `${[0, 36, 8, 44, 14][i]}px` }}>
                <span className={`absolute left-[14%] top-0 z-10 grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white ${i % 2 ? 'bg-teal-500' : 'bg-blue-600'}`}>{i + 1}</span>
                <div className={`grid h-32 w-32 shrink-0 place-items-center rounded-full border bg-gradient-to-b from-white to-sky-50 ${i % 2 ? 'border-teal-200' : 'border-blue-200'}`}>
                  <Icon size={44} strokeWidth={1.4} className={i % 2 ? 'text-teal-500' : 'text-blue-500'} />
                </div>
                <div className={`-mt-4 rounded-full border bg-white px-4 py-1.5 text-sm font-medium text-ink ${i % 2 ? 'border-teal-200' : 'border-blue-200'}`}>{label}</div>
                <span className={`relative mt-3 hidden w-1 flex-1 rounded md:block ${i % 2 ? 'bg-teal-400' : 'bg-blue-500'}`}>
                  <span className={`absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-white ${i % 2 ? 'bg-teal-500' : 'bg-blue-600'} shadow-[0_0_0_4px_rgba(37,99,235,.14)]`} />
                </span>
              </div>))}
          </div>
          <div className="mx-auto -mt-px hidden h-1 max-w-[88%] rounded-full md:block" style={{ background: 'linear-gradient(90deg,#2563eb,#14b8a6)' }} />
        </div>
      </section>

      {/* product: ask box + the real app */}
      <section id="product" className="mx-auto max-w-6xl px-5 py-20">
        <p className="eyebrow">The product</p>
        <h2 className="mt-3 max-w-3xl text-3xl sm:text-5xl">Ask your contracts anything.</h2>
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
          <form className="rounded-[26px] border-[6px] border-sky-200/80 bg-white p-6 shadow-[0_30px_60px_-34px_rgba(25,25,112,.4)]" onSubmit={(e) => { e.preventDefault(); void go(q.trim() || undefined) }}>
            <h3 className="text-center text-2xl">Ask Clausio</h3>
            <p className="mt-2 text-center text-sm text-slate-500">Search across clauses, dates, amounts and obligations in your contracts.</p>
            <div className="mt-5 rounded-2xl border border-slate-200 p-3">
              <div className="flex gap-2"><Sparkles size={16} className="mt-1 shrink-0 text-blue-500" />
                <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} placeholder="Ask anything about your contracts…"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void go(q.trim() || undefined) } }}
                  className="w-full resize-none bg-transparent text-sm text-ink outline-none placeholder:text-slate-400" /></div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink">All contracts <ChevronDown size={13} /></span><Paperclip size={15} className="text-slate-400" /></div>
                <button className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" disabled={busy}>Ask <ArrowRight size={15} /></button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">{['Which contracts renew automatically?', 'What are the notice periods?'].map((s) => <button type="button" key={s} onClick={() => setQ(s)} className="chip px-3 py-1.5 text-xs text-ink">{s}</button>)}</div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={13} className="text-teal-500" />Opens a demo workspace. Answers cite their clause.</p>
          </form>

          <div>
            <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
              {SHOTS.map((t, i) => <button key={t.key} onClick={() => setShot(i)} className={`rounded-full px-5 py-1.5 text-sm font-semibold transition ${shot === i ? 'bg-navy-900 text-white' : 'text-slate-500 hover:text-navy-900'}`}>{t.key}</button>)}
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_60px_-34px_rgba(25,25,112,.4)]">
              <div className="flex gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-2.5"><i className="h-2.5 w-2.5 rounded-full bg-slate-300" /><i className="h-2.5 w-2.5 rounded-full bg-slate-300" /><i className="h-2.5 w-2.5 rounded-full bg-slate-300" /></div>
              <img key={SHOTS[shot].src} src={SHOTS[shot].src} alt={SHOTS[shot].alt} className="aspect-[16/10] w-full object-cover object-top" />
            </div>
          </div>
        </div>
      </section>

      {/* closing call to action + footer */}
      <section className="relative overflow-hidden px-5 pb-10 pt-28">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-8" style={{ background: 'radial-gradient(70% 70% at 80% 40%, rgba(94,200,170,.35), transparent 70%), radial-gradient(60% 60% at 10% 80%, rgba(94,200,170,.25), transparent 70%)', WebkitMaskImage: 'linear-gradient(transparent, #000 30%)', maskImage: 'linear-gradient(transparent, #000 30%)' }} />
        <div className="relative mx-auto max-w-6xl">
          <div className="text-center"><h2 className="mx-auto max-w-3xl text-3xl sm:text-5xl">Have a contract to understand?</h2>
            <p className="mt-4 text-slate-600">Try the demo workspace, or create an account and upload your own.</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"><button className="btn px-8 py-3 text-base" onClick={() => go()} disabled={busy}>Try the demo</button><Link to="/register" className="btn-ghost px-8 py-3 text-base">Create an account</Link></div></div>
          <footer className="mt-24 grid gap-8 border-b border-slate-200/80 pb-8 sm:grid-cols-[1fr_auto]">
            <div><div className="flex items-center gap-2.5"><Logo className="h-9 w-9" /><span className="font-display text-2xl font-bold text-ink">Clausio</span></div>
              <a href="mailto:grind.aman452@gmail.com" className="mt-5 flex items-center gap-2 text-sm text-slate-700 hover:text-navy-900"><Mail size={16} />grind.aman452@gmail.com</a></div>
            <div className="flex gap-16 text-sm text-slate-600">
              <div className="space-y-3"><div className="font-bold text-ink">Product</div><a href="#capabilities" className="block hover:text-navy-900">Capabilities</a><a href="#how" className="block hover:text-navy-900">How it works</a></div>
              <div className="space-y-3"><div className="font-bold text-ink">Project</div><a href="https://github.com/452aman/clausio" target="_blank" rel="noopener" className="block hover:text-navy-900">Source code</a><Link to="/login" className="block hover:text-navy-900">Sign in</Link></div>
            </div>
          </footer>
          <p className="pt-6 text-xs text-slate-500">© 2026 Clausio. A demo project with synthetic sample contracts. Not legal advice.</p>
        </div>
      </section>
    </div>
  )
}
