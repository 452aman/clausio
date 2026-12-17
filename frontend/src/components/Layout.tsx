import { FileText, GitCompare, Home, LogOut, MessageSquare } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-[#eef1ff] text-navy-900' : 'text-slate-600 hover:text-navy-900'}`

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full bg-white px-5 py-2.5 shadow-[0_10px_40px_-18px_rgba(25,25,112,0.35)]">
          <Link to="/" aria-label="Clausio home" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-xl font-bold text-ink">Clausio</span></Link>
          <nav className="flex gap-1">
            <NavLink to="/" end className={cls}><Home size={15} />Home</NavLink>
            <NavLink to="/contracts" className={cls}><FileText size={15} />Contracts</NavLink>
            <NavLink to="/chat" className={cls}><MessageSquare size={15} />Ask</NavLink>
            <NavLink to="/compare" className={cls}><GitCompare size={15} />Compare</NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 text-sm text-slate-600 md:flex"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#eef1ff] text-xs font-bold text-navy-900">{(user?.name ?? '?').slice(0, 1).toUpperCase()}</span>{user?.name?.toLowerCase() === 'demo' ? 'Demo workspace' : user?.name}</span>
            <button onClick={logout} className="btn !py-2"><LogOut size={15} />Sign out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28"><Outlet /></main>
      <footer className="mx-auto max-w-6xl px-5 pb-8 text-xs text-slate-500">
        Information to help you read faster, not legal advice. <Link to="/benchmark" className="ml-2 underline hover:text-ink">Retrieval benchmark</Link>
      </footer>
    </div>
  )
}
