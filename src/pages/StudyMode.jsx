import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet } from '../utils/storage'
import { isDueToday } from '../utils/srs'

const modes = [
  { key: 'flashcard', label: 'Flashcard', desc: '翻牌看答案', icon: '🃏' },
  { key: 'choice', label: '選擇題', desc: '四選一測驗', icon: '✅' },
  { key: 'match', label: '配對', desc: '點選配對單字', icon: '🔗' },
  { key: 'write', label: '填空', desc: '輸入單字拼寫', icon: '✏️' },
]

export default function StudyMode({ uid }) {
  const { setId } = useParams()
  const [wordSet, setWordSet] = useState(null)

  useEffect(() => {
    getSet(uid, setId).then(setWordSet)
  }, [uid, setId])

  if (!wordSet) return <div className="text-center text-gray-400 py-10">載入中...</div>

  const dueWords = wordSet.words?.filter(w => isDueToday(w)) || []
  const allWords = wordSet.words || []

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to={`/sets/${setId}`} className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-2xl font-bold text-gray-800">{wordSet.name}</h1>
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
        <div className="text-sm text-orange-700 font-medium">今日待複習：{dueWords.length} 張</div>
        <div className="text-xs text-orange-500 mt-1">共 {allWords.length} 個單字</div>
      </div>

      {allWords.length < 4 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-700">
          選擇題和配對模式需要至少 4 個單字
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {modes.map(m => {
          const disabled = (m.key === 'choice' || m.key === 'match') && allWords.length < 4
          return (
            <Link
              key={m.key}
              to={disabled ? '#' : `/study/${setId}/${m.key}`}
              className={`bg-white rounded-xl border p-4 text-center transition ${
                disabled
                  ? 'border-gray-100 opacity-40 pointer-events-none'
                  : 'border-gray-200 hover:border-indigo-400 hover:shadow-sm'
              }`}
            >
              <div className="text-3xl mb-2">{m.icon}</div>
              <div className="font-semibold text-gray-800">{m.label}</div>
              <div className="text-xs text-gray-400 mt-1">{m.desc}</div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
