import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, FileText, Loader2, Plus, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errMsg, sevCls } from '../api'
import type { Doc } from '../types'

const kindLabel: Record<string, string> = { nda: 'NDA', msa: 'Services agreement', employment: 'Employment', lease: 'Lease', sale: 'Sale', other: 'Document' }

export default function Documents() {
  const qc = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const { data: docs = [] } = useQuery({
    queryKey: ['docs'], queryFn: async () => (await api.get<Doc[]>('/documents')).data,
    refetchInterval: (q) => (q.state.data?.some((d) => d.status === 'queued' || d.status === 'processing') ? 1500 : false),
  })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['docs'] }); qc.invalidateQueries({ queryKey: ['stats'] }) }
  const upload = useMutation({
    mutationFn: async (files: File[]) => { const dups: string[] = []; for (const f of files) { const fd = new FormData(); fd.append('file', f); const r = await api.post('/documents', fd); if (r.data.duplicate) dups.push(f.name) } return dups },
    onSuccess: (dups) => { refresh(); if (dups?.length) setNotice(`${dups.join(', ')} ${dups.length > 1 ? 'were' : 'was'} already uploaded, so nothing new was added.`) }, onError: (e) => setError(errMsg(e)),
  })
  const samples = useMutation({ mutationFn: async () => api.post('/documents/load-samples'), onSuccess: refresh })
  const retry = useMutation({ mutationFn: async (id: number) => api.post(`/documents/${id}/retry`), onSuccess: refresh, onError: (e) => setError(errMsg(e)) })
  const remove = useMutation({ mutationFn: async (id: number) => api.delete(`/documents/${id}`), onSuccess: refresh })
  const drop = (e: React.DragEvent) => { e.preventDefault(); setDrag(false); setError(''); upload.mutate([...e.dataTransfer.files]) }

  return (
    <div className="space-y-6" onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={(e) => { if (e.currentTarget === e.target) setDrag(false) }} onDrop={drop}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Library</p><h1 className="mt-1 text-5xl">Contracts</h1>
          <p className="mt-1 text-sm text-slate-500">Each file is split by clause and screened for risk. Drop files anywhere on this page.</p></div>
        <div className="flex gap-2">
          {docs.length === 0 && <button className="btn-ghost" onClick={() => samples.mutate()} disabled={samples.isPending}>Load samples</button>}
          <button className="btn" onClick={() => input.current?.click()} disabled={upload.isPending}><Plus size={16} />{upload.isPending ? 'Uploading…' : 'Add a contract'}</button>
          <input ref={input} type="file" multiple hidden accept=".pdf,.docx,.txt,.md" onChange={(e) => { setError(''); upload.mutate([...(e.target.files ?? [])]) }} />
        </div>
      </div>

      {notice && <p className="rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-700">{notice}</p>}
      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className={`card divide-y divide-slate-100 overflow-hidden transition ${drag ? 'ring-2 ring-ink/40' : ''}`}>
        {docs.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No contracts yet. Add one, or load the samples to try it out.</p>}
        {docs.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
            <FileText className="shrink-0 text-slate-400" size={20} />
            <div className="min-w-0 flex-1">
              {d.status === 'ready' ? <Link to={`/documents/${d.id}`} className="block truncate font-medium text-ink hover:underline">{d.name}</Link> : <div className="truncate font-medium text-ink">{d.name}</div>}
              <div className="text-xs text-slate-500">{kindLabel[d.kind] ?? d.kind}{d.status === 'ready' && ` · ${d.chunk_count} clauses`}</div>
            </div>
            {(d.status === 'queued' || d.status === 'processing') && (
              <div className="w-48"><div className="mb-1 flex items-center gap-2 text-xs text-slate-500"><Loader2 size={12} className="animate-spin" />{d.stage}</div>
                <div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-ink transition-all" style={{ width: `${d.progress}%` }} /></div></div>)}
            {d.status === 'failed' && <div className="flex items-center gap-3"><p className="flex max-w-xs items-start gap-1 text-xs text-rose-600"><AlertTriangle size={12} className="mt-0.5 shrink-0" />{d.error}</p><button className="btn-ghost !py-1.5" disabled={retry.isPending} onClick={() => retry.mutate(d.id)}><RotateCcw size={13} />Retry</button></div>}
            {d.status === 'ready' && (
              <div className="flex flex-wrap gap-1.5">{(['high', 'medium', 'low', 'info'] as const).filter((s) => d.risk_counts[s] > 0).map((s) => (
                <span key={s} className={`rounded px-2 py-0.5 text-xs font-medium ring-1 ${sevCls[s]}`}>{d.risk_counts[s]} {s}</span>))}
                {d.suspicious_chunks > 0 && <span title="Instruction-like text found. It is fenced as data and never obeyed." className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-300"><ShieldAlert size={12} />{d.suspicious_chunks} flagged</span>}</div>)}
            <button className="text-slate-400 hover:text-rose-600" onClick={() => confirm(`Delete ${d.name}?`) && remove.mutate(d.id)} aria-label={`Delete ${d.name}`}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
