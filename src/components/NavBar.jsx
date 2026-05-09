import { Link, useLocation } from 'react-router-dom'

export default function NavBar({ user, onLogout }) {
  const { pathname } = useLocation()

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600">VocabApp</Link>
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className={`text-sm font-medium ${pathname === '/' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'}`}
          >
            首頁
          </Link>
          <Link
            to="/sets"
            className={`text-sm font-medium ${pathname.startsWith('/sets') ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'}`}
          >
            字組
          </Link>
          {user?.photoURL && (
            <button onClick={onLogout} title="登出">
              <img src={user.photoURL} className="w-7 h-7 rounded-full hover:opacity-80" alt="avatar" />
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
