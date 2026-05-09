import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet, saveSet } from '../utils/storage'
import { calcNextReview, isDueToday } from '../utils/srs'

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

export default function WriteMode({ uid }) {
  const { setId } = useParams()
  const [wordSet, setWordSet] = useState(null)
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [done, setDone] = useState(false)
  const [score, setScore] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    getSet(uid, setId).then(s => {
      setWordSet(s)
      const due = s?.words?.filter(w => isDueToday(w)) || []
      setQueue(shuffle(due.length > 0 ? due : s?.words || []))
    })
  }, [uid, setId])

  useEffect(() => {
    if (!result) inputRef.current?.focus()
  }, [result, index])

  async function handleSubmit() {
    if (!input.trim()) return
    const word = queue[index]
    const correct = input.trim().toLowerCase() === word.term.toLowerCase()
    setResult({ correct, answer: word.term })
    const quality = correct ? 4 : 1
    const updated = calcNextReview(word, quality)
    const newWords = wordSet.words.map(w =>
      w.id === word.id ? { ...w, ...updated } : w
    )
    const updatedSet = { ...wordSet, words: newWords }
    await saveSet(uid, updatedSet)
    setWordSet(updatedSet)
    if (correct) setScore(s => s + 1)
  }

  function next() {
    if (index + 1 >= queue.length) setDone(true)
    else { setIndex(i => i + 1); setInput(''); setResult(null) }
  }

  if (!wordSet) return <div className="text-center py-20 text-gray-400">載入中...</div>
  if (queue.length === 0) return <div className="text-center py-20 text-gray-400">沒有單字可複習</div>

  if (done) return (
    <div className="text-center py-16 space-y-4">
      <div className="text-5xl">{score === queue.length ? '🏆' : '📝'}</div>
      <h2 className="text-2xl font-bold text-gray-800">填空完成！</h2>
      <p className="text-gray-500">答對 {score} / {queue.length} 題</p>
      <div className="flex gap-3 justify-center mt-4">
        <button onClick={() => { setIndex(0); setScore(0); setInput(''); setResult(null); setDone(false); setQueue(shuffle(queue)) }}
          className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm hover:bg-indigo-700">再來一次</button>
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

      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <p className="text-sm text-gray-400 mb-2">請輸入這個中文的英文單字</p>
        <div className="text-4xl font-bold text-gray-800">{word.definition}</div>
      </div>

      <div className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') result ? next() : handleSubmit() }}
          disabled={!!result}
          placeholder="輸入英文單字..."
          className={`w-full border rounded-xl px-4 py-3 text-center text-lg focus:outline-none focus:ring-2 transition ${
            result
              ? result.correct ? 'border-green-400 bg-green-50 text-green-800' : 'border-red-400 bg-red-50 text-red-800'
              : 'border-gray-300 focus:ring-indigo-400'
          }`}
        />
        {result && (
          <div className={`rounded-xl p-3 text-center text-sm font-medium ${result.correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {result.correct ? '正確！' : `答案是：${result.answer}`}
          </div>
        )}
        {!result ? (
          <button onClick={handleSubmit} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700">確認</button>
        ) : (
          <button onClick={next} className="w-full bg-gray-800 text-white py-3 rounded-xl font-medium hover:bg-gray-900">下一題 →</button>
        )}
      </div>
    </div>
  )
}
