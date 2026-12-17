import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, GitCompare } from 'lucide-react'
import { useState } from 'react'
import { api, authFetch, readSSE } from '../api'
import type { Citation, Doc } from '../types'

const TOPICS = ['Termination and notice', 'Limitation of liability', 'Governing law and disputes', 'Payment and fees', 'Confidentiality', 'Intellectual property']
interface Side { doc_id: number; name: string; clauses: Citation[] }

// Inline: turn [A1] / [A1, B2] citation markers into chips and **bold** into <strong>.
const chipCls = (side: string) => `mx-0.5 rounded px-1.5 text-xs font-semibold ${side === 'A' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'}`
function Inline({ text }: { text: string }) {
  return <>{text.split(/(\[\s*[AB]\d+(?:\s*,\s*[AB]\d+)*\s*\]|\*\*[^*]+\*\*)/g).map((p, i) => {
    if (/^\[\s*[AB]\d/.test(p)) return <span key={i}>{[...p.matchAll(/([AB])(\d+)/g)].map((m, j) => <span key={j} className={chipCls(m[1])}>{m[1]}{m[2]}</span>)}</span>
    const b = p.match(/^\*\*(.+)\*\*$/)
    return b ? <strong key={i}>{b[1]}</strong> : <span key={i}>{p}</span>
  })}</>
}

// The model answers in light markdown (headings, dashes, bullets): render those instead of showing the symbols.
function Summary({ text, streaming }: { text: string; streaming: boolean }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-1.5 leading-relaxed text-slate-800">
      {lines.map((raw, i) => {
        const line = raw.trimEnd()
        if (!line.trim()) return null
        if (/^\s*-{3,}\s*$/.test(line)) return <hr key={i} className="my-3 border-slate-200" />
        const h = line.match(/^\s*#{1,6}\s+(.*)$/)
        if (h) return <h3 key={i} className="pt-2 text-xl"><Inline text={h[1]} /></h3>
        const b = line.match(/^(\s*)[-*]\s+(.*)$/)
        if (b) return <div key={i} className="flex gap-2" style={{ paddingLeft: Math.min(b[1].length, 6) * 6 }}><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" /><span><Inline text={b[2]} /></span></div>
        return <p key={i}><Inline text={line} /></p>
      })}
      {streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-ink align-middle" />}
    </div>
  )
}

function Column({ tag, side, tone }: { tag: string; side: Side; tone: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><span className={`rounded px-2 py-0.5 text-xs font-bold ${tone}`}>{tag}</span><span className="truncate font-medium">{side.name}</span></div>
      {side.clauses.length === 0 && <p className="card p-4 text-sm text-slate-500">No relevant clause found.</p>}
      {side.clauses.map((c) => (
        <div key={c.chunk_id} className="card p-4 text-sm">
          <div className="mb-1 flex items-center gap-2 text-xs text-slate-500"><span className={`rounded px-1.5 font-semibold ${tone}`}>{tag}{c.n}</span><span className="truncate">{c.section}</span>
            {c.suspicious && <span className="ml-auto flex items-center gap-1 text-amber-700"><AlertTriangle size={12} />flagged</span>}</div>
          <p className="whitespace-pre-wrap text-slate-600">{c.text}</p>
        </div>))}
    </div>
  )
}

export default function Compare() {
  const { data: docs = [] } = useQuery({ queryKey: ['docs'], queryFn: async () => (await api.get<Doc[]>('/documents')).data })
  const ready = docs.filter((d) => d.status === 'ready')
  const [a, setA] = useState<number | ''>('')
  const [b, setB] = useState<number | ''>('')
  const [topic, setTopic] = useState('')
  const [sides, setSides] = useState<{ a: Side; b: Side } | null>(null)
  const [summary, setSummary] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (t = topic) => {
    if (!a || !b || a === b || t.trim().length < 3) return
    setBusy(true); setError(''); setSummary(''); setNote(''); setSides(null); setTopic(t)
    try {
      const res = await authFetch('/api/v1/compare', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doc_a: a, doc_b: b, topic: t }) })
      await readSSE(res, (ev) => {
        if (ev.type === 'retrieval') setSides({ a: ev.a, b: ev.b })
        else if (ev.type === 'token') setSummary((s) => s + ev.text)
        else if (ev.type === 'done') { if (ev.answer && !ev.answer.trim()) setNote(ev.meta?.note ?? ''); else if (ev.meta?.note) setNote(ev.meta.note) }
        else if (ev.type === 'error') setError(ev.message)
      })
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  const pick = (v: string, set: (n: number | '') => void) => set(v ? +v : '')

  return (
    <div className="space-y-6">
      <div><h1 className="text-4xl">Compare contracts</h1><p className="text-sm text-slate-500">Pick two contracts and a topic. You get the matching clauses side by side and a cited summary of the differences.</p></div>
      <div className="card grid gap-3 p-4 md:grid-cols-[1fr_1fr_1.4fr_auto]">
        <div><label className="label">Contract A</label><select className="input" value={a} onChange={(e) => pick(e.target.value, setA)}><option value="">Select…</option>{ready.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div><label className="label">Contract B</label><select className="input" value={b} onChange={(e) => pick(e.target.value, setB)}><option value="">Select…</option>{ready.filter((d) => d.id !== a).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div><label className="label">Topic</label><input className="input" placeholder="e.g. termination notice" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} /></div>
        <div className="flex items-end"><button className="btn-gold w-full" disabled={busy || !a || !b || topic.trim().length < 3} onClick={() => run()}><GitCompare size={15} />{busy ? 'Comparing…' : 'Compare'}</button></div>
      </div>
      <div className="flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t} disabled={busy || !a || !b} onClick={() => run(t)} className="rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-600 hover:border-indigo-500 hover:text-indigo-600 disabled:opacity-40">{t}</button>)}</div>
      {ready.length < 2 && <p className="card p-6 text-center text-sm text-slate-500">You need at least two processed contracts. Load the samples on the Documents page.</p>}
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {sides && (<>
        {(summary || busy) && <div className="card p-5"><h2 className="mb-2 font-semibold">Summary of differences</h2><Summary text={summary} streaming={busy} /><p className="mt-3 text-xs text-slate-500">Information to help you read faster, not legal advice.</p></div>}
        {note && <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-amber-800">{note}</p>}
        <div className="grid gap-5 lg:grid-cols-2"><Column tag="A" side={sides.a} tone="bg-sky-100 text-sky-700" /><Column tag="B" side={sides.b} tone="bg-amber-100 text-amber-700" /></div>
      </>)}
    </div>
  )
}
