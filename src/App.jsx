import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Login from './pages/Login'
import Home from './pages/Home'
import WordSets from './pages/WordSets'
import WordSetDetail from './pages/WordSetDetail'
import StudyMode from './pages/StudyMode'
import Flashcard from './pages/Flashcard'
import MultipleChoice from './pages/MultipleChoice'
import Match from './pages/Match'
import WriteMode from './pages/WriteMode'
import NavBar from './components/NavBar'

export default function App() {
  const { user, login, logout } = useAuth()

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">載入中...</div>
      </div>
    )
  }

  if (!user) return <Login onLogin={login} />

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <NavBar user={user} onLogout={logout} />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
          <Routes>
            <Route path="/" element={<Home uid={user.uid} />} />
            <Route path="/sets" element={<WordSets uid={user.uid} />} />
            <Route path="/sets/:setId" element={<WordSetDetail uid={user.uid} />} />
            <Route path="/study/:setId" element={<StudyMode uid={user.uid} />} />
            <Route path="/study/:setId/flashcard" element={<Flashcard uid={user.uid} />} />
            <Route path="/study/:setId/choice" element={<MultipleChoice uid={user.uid} />} />
            <Route path="/study/:setId/match" element={<Match uid={user.uid} />} />
            <Route path="/study/:setId/write" element={<WriteMode uid={user.uid} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
