import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet, saveSet } from '../utils/storage'
import { calcNextReview, isDueToday } from '../utils/srs'

const ratings = [
  { q: 1, label: '完全不會', color: 'bg-red-100 text-red-700 hover:bg-red-200' },
  { q: 2, label: '很模糊', color: 'bg-orange-100 text-orange-700 hover:bg-orange-200' },
  { q: 3, label: '記得', color: 'bg-green-100 text-green-700 hover:bg-green-200' },
  { q: 4, label: '很熟悉', color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200' },
]

export default function Flashcard({ uid }) {
  const { setId } = useParams()
  const [wordSet, setWordSet] = useState(null)
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    getSet(uid, setId).then(s => {
      setWordSet(s)
      const due = s?.words?.filter(w => isDueToday(w)) || []
      setQueue(due.length > 0 ? due : s?.words || [])
    })
  }, [uid, setId])

  async function rate(quality) {
    const word = queue[index]
    const updated = calcNextReview(word, quality)
    const newWords = wordSet.words.map(w =>
      w.id === word.id ? { ...w, ...updated } : w
    )
    const updatedSet = { ...wordSet, words: newWords }
    await saveSet(uid, updatedSet)
    setWordSet(updatedSet)

    if (index + 1 >= queue.length) {
      setDone(true)
    } else {
      setIndex(i => i + 1)
      setFlipped(false)
    }
  }

  if (!wordSet) return <div className="text-center py-20 text-gray-400">載入中...</div>
  if (queue.length === 0) return <div className="text-center py-20 text-gray-400">沒有單字可複習</div>

  if (done) return (
    <div className="text-center py-16 space-y-4">
      <div className="text-5xl">🎉</div>
      <h2 className="text-2xl font-bold text-gray-800">這輪完成！</h2>
      <p className="text-gray-500">系統已根據你的評分安排下次複習</p>
      <div className="flex gap-3 justify-center mt-4">
        <button onClick={() => { setIndex(0); setFlipped(false); setDone(false) }} className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm hover:bg-indigo-700">再來一次</button>
        <Link to={`/study/${setId}`} className="bg-gray-100 text-gray-700 px-5 py-2 rounded-full text-sm hover:bg-gray-200">換模式</Link>
      </div>
    </div>
  )

  const word = queue[index]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link to={`/study/${setId}`} className="text-gray-400 hover:text-gray-600">←</Link>
        <span className="text-sm text-gray-400">{index + 1} / {queue.length}</span>
      </div>

      <div className="w-full h-2 bg-gray-100 rounded-full">
        <div className="h-2 bg-indigo-400 rounded-full transition-all" style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>

      <div
        className="bg-white rounded-2xl border border-gray-200 p-8 text-center min-h-52 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-300 transition select-none"
        onClick={() => setFlipped(f => !f)}
      >
        {!flipped ? (
          <>
            <div className="text-4xl font-bold text-gray-800">{word.term}</div>
            {word.phonetic && <div className="text-gray-400 mt-2">{word.phonetic}</div>}
            <div className="text-sm text-gray-300 mt-6">點擊翻牌</div>
          </>
        ) : (
          <>
            <div className="text-2xl font-bold text-indigo-600">{word.definition}</div>
            <div className="text-gray-500 mt-3 text-lg">{word.term}</div>
          </>
        )}
      </div>

      {flipped && (
        <div className="space-y-2">
          <p className="text-center text-sm text-gray-500">你記得多少？</p>
          <div className="grid grid-cols-2 gap-2">
            {ratings.map(r => (
              <button key={r.q} onClick={() => rate(r.q)} className={`py-3 rounded-xl text-sm font-medium transition ${r.color}`}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
