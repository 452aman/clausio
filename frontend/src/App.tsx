import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './components/Layout'
import Auth from './pages/Auth'
import Chat from './pages/Chat'
import Compare from './pages/Compare'
import DocumentDetail from './pages/DocumentDetail'
import Documents from './pages/Documents'
import Home from './pages/Home'
import Evaluation from './pages/Evaluation'
import Landing from './pages/Landing'

function Protected() {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-8 text-slate-500">Loading…</p>
  return user ? <Layout /> : <Navigate to="/welcome" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route element={<Protected />}>
        <Route index element={<Home />} />
        <Route path="contracts" element={<Documents />} />
        <Route path="documents/:id" element={<DocumentDetail />} />
        <Route path="chat" element={<Chat />} />
        <Route path="compare" element={<Compare />} />
        <Route path="benchmark" element={<Evaluation />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
