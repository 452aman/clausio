import { FileText, GitCompare, Home, LogOut, MessageSquare } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm transition ${isActive ? 'bg-ink text-white shadow-md' : 'glass text-ink hover:bg-white/90'}`

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/50 bg-white/40 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link to="/" aria-label="Clausio home" className="flex items-center gap-2.5"><Logo className="h-9 w-9" /><span className="font-display text-2xl text-ink">Clausio</span></Link>
          <nav className="flex gap-2">
            <NavLink to="/" end className={cls}><Home size={15} />Home</NavLink>
            <NavLink to="/contracts" className={cls}><FileText size={15} />Contracts</NavLink>
            <NavLink to="/chat" className={cls}><MessageSquare size={15} />Ask</NavLink>
            <NavLink to="/compare" className={cls}><GitCompare size={15} />Compare</NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <span className="glass hidden items-center gap-2 rounded-xl py-1 pl-1.5 pr-3 text-sm text-ink sm:flex"><span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-xs text-white">{(user?.name ?? '?').slice(0, 1).toUpperCase()}</span>{user?.name?.toLowerCase() === 'demo' ? 'Demo workspace' : user?.name}</span>
            <button onClick={logout} className="btn-ghost !rounded-xl !py-2"><LogOut size={15} />Sign out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28"><Outlet /></main>
      <footer className="mx-auto max-w-6xl px-5 pb-8 text-xs text-stone-500">
        Information to help you read faster, not legal advice. <Link to="/benchmark" className="ml-2 underline hover:text-ink">Retrieval benchmark</Link>
      </footer>
    </div>
  )
}
