import { FileText, GitCompare, LogOut, MessageSquare } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-30 px-3">
        <div className="mx-auto flex max-w-5xl items-center gap-3 rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 shadow-[0_8px_30px_-12px_rgba(25,25,112,0.25)] backdrop-blur-xl">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-[15px] font-bold text-ink"><Logo className="h-7 w-7" /><span className="hidden sm:inline">Legal Document Intelligence</span></Link>
          <nav className="mx-auto flex gap-1">
            <NavLink to="/" end className={cls}><FileText size={15} />Documents</NavLink>
            <NavLink to="/chat" className={cls}><MessageSquare size={15} />Ask</NavLink>
            <NavLink to="/compare" className={cls}><GitCompare size={15} />Compare</NavLink>
          </nav>
          <div className="flex shrink-0 items-center gap-1 text-sm text-slate-600"><span className="hidden md:inline">{user?.name}</span>
            <button onClick={logout} className="rounded-full p-2 hover:bg-slate-100" aria-label="Log out"><LogOut size={16} /></button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24"><Outlet /></main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-slate-400">
        Information to help you read faster, not legal advice. <Link to="/benchmark" className="ml-2 underline hover:text-slate-600">Retrieval benchmark</Link>
      </footer>
    </div>
  )
}
