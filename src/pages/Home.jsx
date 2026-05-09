import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSets } from '../utils/storage'
import { isDueToday } from '../utils/srs'

export default function Home({ uid }) {
  const [stats, setStats] = useState({ dueCount: 0, totalSets: 0, dueSets: [] })

  useEffect(() => {
    getSets(uid).then(sets => {
      const dueSets = sets.filter(s => s.words?.some(w => isDueToday(w)))
      const dueCount = sets.reduce((acc, s) =>
        acc + (s.words?.filter(w => isDueToday(w)).length || 0), 0
      )
      setStats({ dueCount, totalSets: sets.length, dueSets })
    })
  }, [uid])

  return (
    <div className="space-y-6">
      <div className="text-center pt-4">
        <h1 className="text-3xl font-bold text-gray-800">今日學習</h1>
        <p className="text-gray-500 mt-1">跟著遺忘曲線，每天複習才能記住</p>
      </div>

      <div className="bg-indigo-600 text-white rounded-2xl p-6 text-center">
        <div className="text-6xl font-bold">{stats.dueCount}</div>
        <div className="text-indigo-200 mt-2">張單字待複習</div>
      </div>

      {stats.dueSets.length > 0 ? (
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-700">待複習字組</h2>
          {stats.dueSets.map(s => {
            const due = s.words?.filter(w => isDueToday(w)).length || 0
            return (
              <Link
                key={s.id}
                to={`/study/${s.id}`}
                className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-gray-200 hover:border-indigo-400 transition"
              >
                <div>
                  <div className="font-medium text-gray-800">{s.name}</div>
                  <div className="text-sm text-gray-400">{due} 張待複習</div>
                </div>
                <span className="text-indigo-500 text-sm font-medium">開始 →</span>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400">
          {stats.totalSets === 0 ? (
            <>
              <p className="text-lg">還沒有字組</p>
              <Link to="/sets" className="mt-3 inline-block bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-indigo-700">
                建立第一個字組
              </Link>
            </>
          ) : (
            <p className="text-lg">今天的複習都完成了！</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-800">{stats.totalSets}</div>
          <div className="text-sm text-gray-400 mt-1">字組數量</div>
        </div>
        <Link to="/sets" className="bg-white rounded-xl p-4 border border-gray-200 text-center hover:border-indigo-400 transition">
          <div className="text-2xl">+</div>
          <div className="text-sm text-gray-400 mt-1">新增字組</div>
        </Link>
      </div>
    </div>
  )
}
