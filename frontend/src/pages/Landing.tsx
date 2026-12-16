import { FileSearch, GitCompare, Lock, ScanSearch } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errMsg } from '../api'
import { useAuth } from '../auth'
import Logo from '../components/Logo'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const steps = [
  ['Upload', 'PDF, DOCX or text contracts'],
  ['Clause check', 'Split by clause, screened for risk'],
  ['Cited answer', 'Every answer points to its clause'],
  ['Your review', 'You decide, nothing is final'],
]
const features = [
  { icon: FileSearch, title: 'Answers with citations', text: 'Ask in plain English. Each answer links to the exact clause it came from.' },
  { icon: ScanSearch, title: 'Risk screening', text: 'Liability caps, auto-renewals and one-sided terms are flagged on upload.' },
  { icon: GitCompare, title: 'Side-by-side comparison', text: 'Compare two contracts on any topic and see the differences in one view.' },
  { icon: Lock, title: 'Private by default', text: 'Each account has its own workspace. Uploaded text is treated as data, never as instructions.' },
]

export default function Landing() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (user) return <Navigate to="/" replace />
  const demo = async () => {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return navigate('/register')
    setBusy(true); setError('')
    try { await login(DEMO_EMAIL, DEMO_PASSWORD); navigate('/') } catch (e) { setError(errMsg(e)) } finally { setBusy(false) }
  }
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-30 px-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-2 font-display text-[15px] font-bold text-ink"><Logo className="h-7 w-7" />Legal Document Intelligence</div>
          <div className="flex items-center gap-2"><Link to="/login" className="px-3 text-sm font-medium text-slate-600 hover:text-ink">Sign in</Link><Link to="/register" className="btn">Get started</Link></div>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-5 pb-16 pt-36 text-center">
        <p className="eyebrow">Contract intelligence</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">Read contracts in minutes, not hours.</h1>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-500">Upload agreements, ask questions, and get answers that cite the clause they came from. Built for the reviews legal and operations teams do every week.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button className="btn px-7 py-3" onClick={demo} disabled={busy}>{busy ? 'Opening demo…' : 'Try the live demo'}</button>
          <Link to="/login" className="btn-ghost px-7 py-3">Sign in</Link>
        </div>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

        <div className="card mx-auto mt-14 max-w-xl p-5 text-left">
          <div className="eyebrow">Ask your contracts</div>
          <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">How long do confidentiality obligations last after the NDA ends?</div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">The confidentiality obligations survive termination or expiry of the agreement for <strong>five years</strong> <span className="mx-0.5 rounded bg-indigo-50 px-1.5 text-xs font-semibold text-indigo-700">1</span>.</p>
          <p className="mt-3 text-xs text-slate-400">1 Section 4.3 · Acme and Globex NDA (sample contract)</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">From file to checked answer in four steps.</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="card p-5"><div className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-white">{i + 1}</div>
              <div className="mt-3 font-display font-semibold text-ink">{t}</div><p className="mt-1 text-sm text-slate-500">{d}</p></li>))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <p className="eyebrow">Capabilities</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">What you get on day one.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card flex gap-4 p-6"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-brand"><Icon size={20} /></div>
              <div><div className="font-display font-semibold text-ink">{title}</div><p className="mt-1 text-sm leading-relaxed text-slate-500">{text}</p></div></div>))}
        </div>
      </section>

      <footer className="mx-auto max-w-5xl px-5 pb-10 pt-6 text-xs text-slate-400">Demo project with synthetic sample contracts. Not legal advice.</footer>
    </div>
  )
}
