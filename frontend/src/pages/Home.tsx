import { useQueries, useQuery } from '@tanstack/react-query'
import { ArrowRight, ArrowUpRight, FileText, MessageSquare, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, sevCls } from '../api'
import { useAuth } from '../auth'
import type { Conversation, Doc, DocDetail } from '../types'

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
const SUGGESTIONS = ['Which contracts renew automatically?', 'What does the employee agree not to do after leaving?', 'Where is liability capped?', 'What are the notice periods?']
const RANK: Record<string, number> = { high: 0, medium: 1, low: 2, info: 3 }

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { data: docs } = useQuery({ queryKey: ['docs'], queryFn: async () => (await api.get<Doc[]>('/documents')).data })
  const { data: convs } = useQuery({ queryKey: ['convs'], queryFn: async () => (await api.get<Conversation[]>('/conversations')).data })
  const ready = (docs ?? []).filter((d) => d.status === 'ready')
  // same query key as the document page, so opening a contract afterwards is instant
  const details = useQueries({ queries: ready.map((d) => ({ queryKey: ['doc', String(d.id)], queryFn: async () => (await api.get<DocDetail>(`/documents/${d.id}`)).data })) })
  const flags = details.flatMap((r) => (r.data ? r.data.risks.filter((x) => x.severity !== 'info').map((x) => ({ ...x, docId: r.data!.id, docName: r.data!.name })) : []))
    .sort((a, b) => RANK[a.severity] - RANK[b.severity]).slice(0, 5)
  const toCheck = ready.reduce((n, d) => n + d.risk_counts.high + d.risk_counts.medium, 0)
  const ask = (text = q) => { const t = text.trim(); if (t) navigate('/chat', { state: { q: t } }) }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Workspace</p><h1 className="mt-1 text-5xl">{greeting()}{user && user.name.toLowerCase() !== 'demo' ? `, ${user.name.split(' ')[0]}` : ''}</h1>
          <p className="mt-1 text-sm text-slate-500">{!docs ? 'Opening your workspace…' : ready.length === 0 ? 'Add a contract to get started' : `${ready.length} contract${ready.length > 1 ? 's' : ''} · ${toCheck} clause${toCheck === 1 ? '' : 's'} worth a look`}</p></div>
        <Link to="/contracts" className="btn"><Plus size={16} />Add a contract</Link>
      </div>

      <form className="card p-5" onSubmit={(e) => { e.preventDefault(); ask() }}>
        <label htmlFor="ask" className="eyebrow">Ask your contracts</label>
        <div className="relative mt-2">
          <textarea id="ask" value={q} onChange={(e) => setQ(e.target.value)} rows={2} placeholder="e.g. How long do confidentiality obligations last after the NDA ends?"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask() } }}
            className="w-full resize-none rounded-2xl bg-white/70 p-4 pr-16 text-[15px] leading-relaxed text-ink outline-none placeholder:text-stone-400 focus:bg-white" />
          <button className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition hover:scale-105" aria-label="Ask"><ArrowRight size={18} /></button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <button type="button" key={s} onClick={() => ask(s)} className="chip px-3 py-1.5 text-xs text-ink">{s}</button>)}</div>
      </form>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="card p-6 lg:col-span-3">
          <h2 className="text-2xl">Review next</h2>
          <p className="mb-3 text-sm text-slate-500">Clauses that may favour the other side.</p>
          {!docs && <p className="py-6 text-center text-sm text-slate-500">Loading…</p>}
          {docs && flags.length === 0 && <p className="py-6 text-center text-sm text-slate-500">{ready.length ? 'Nothing unusual found. Nice.' : 'Upload a contract and risky terms will show up here.'}</p>}
          <ul className="divide-y divide-slate-100">{flags.map((f, i) => (
            <li key={i} className="flex items-start gap-3 py-3.5">
              <span className={`mt-0.5 w-[70px] shrink-0 rounded px-2 py-0.5 text-center text-[11px] font-semibold uppercase ring-1 ${sevCls[f.severity]}`}>{f.severity}</span>
              <div className="min-w-0 flex-1"><div className="font-medium text-ink">{f.topic}</div>
                <div className="text-xs text-slate-500">{f.docName} · {f.section}</div>
                <p className="mt-1 text-sm text-slate-600">{f.why}</p></div>
              <Link to={`/documents/${f.docId}`} className="btn-ghost shrink-0 !py-1.5">Open<ArrowUpRight size={14} /></Link>
            </li>))}</ul>
        </section>

        <section className="card p-6 lg:col-span-2">
          <h2 className="text-2xl">Recent questions</h2>
          <p className="mb-3 text-sm text-slate-500">Pick up where you left off.</p>
          {convs && convs.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No questions yet.</p>}
          <ul className="space-y-1">{(convs ?? []).slice(0, 6).map((c) => (
            <li key={c.id}><button onClick={() => navigate('/chat', { state: { conv: c.id } })} className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm text-ink hover:bg-white/70"><MessageSquare size={15} className="shrink-0 text-slate-400" /><span className="truncate">{c.title}</span></button></li>))}</ul>
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Your contracts</h2><Link to="/contracts" className="text-sm text-ink underline underline-offset-4">Manage</Link></div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {ready.slice(0, 4).map((d) => (
            <Link key={d.id} to={`/documents/${d.id}`} className="card flex flex-col gap-2 p-5 transition hover:-translate-y-0.5">
              <FileText size={18} className="text-slate-400" />
              <div className="truncate font-medium text-ink">{d.name}</div>
              <div className="text-xs text-slate-500">{d.chunk_count} clauses</div>
            </Link>))}
        </div>
      </section>
    </div>
  )
}
