import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet, saveSet } from '../utils/storage'
import { calcNextReview, isDueToday } from '../utils/srs'

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

function buildQuestion(word, allWords) {
  const distractors = shuffle(allWords.filter(w => w.id !== word.id)).slice(0, 3)
  return { word, options: shuffle([word, ...distractors]) }
}

export default function MultipleChoice({ uid }) {
  const { setId } = useParams()
  const [wordSet, setWordSet] = useState(null)
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState(null)
  const [selected, setSelected] = useState(null)
  const [done, setDone] = useState(false)
  const [score, setScore] = useState(0)

  useEffect(() => {
    getSet(uid, setId).then(s => {
      setWordSet(s)
      const due = s?.words?.filter(w => isDueToday(w)) || []
      const q = due.length >= 4 ? due : s?.words || []
      setQueue(q)
      if (q.length > 0) setQuestion(buildQuestion(q[0], s.words))
    })
  }, [uid, setId])

  async function handleSelect(option) {
    if (selected) return
    setSelected(option)
    const correct = option.id === question.word.id
    const quality = correct ? 4 : 1
    const updated = calcNextReview(question.word, quality)
    const newWords = wordSet.words.map(w =>
      w.id === question.word.id ? { ...w, ...updated } : w
    )
    const updatedSet = { ...wordSet, words: newWords }
    await saveSet(uid, updatedSet)
    setWordSet(updatedSet)
    if (correct) setScore(s => s + 1)

    setTimeout(() => {
      if (index + 1 >= queue.length) {
        setDone(true)
      } else {
        const next = index + 1
        setIndex(next)
        setQuestion(buildQuestion(queue[next], updatedSet.words))
        setSelected(null)
      }
    }, 1000)
  }

  if (!wordSet || !question) return <div className="text-center py-20 text-gray-400">載入中...</div>

  if (done) return (
    <div className="text-center py-16 space-y-4">
      <div className="text-5xl">{score === queue.length ? '🏆' : '📝'}</div>
      <h2 className="text-2xl font-bold text-gray-800">測驗完成！</h2>
      <p className="text-gray-500">答對 {score} / {queue.length} 題</p>
      <div className="flex gap-3 justify-center mt-4">
        <button onClick={() => { setIndex(0); setScore(0); setSelected(null); setDone(false); setQuestion(buildQuestion(queue[0], wordSet.words)) }}
          className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm hover:bg-indigo-700">再來一次</button>
        <Link to={`/study/${setId}`} className="bg-gray-100 text-gray-700 px-5 py-2 rounded-full text-sm hover:bg-gray-200">換模式</Link>
      </div>
    </div>
  )

  const { word, options } = question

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
        <p className="text-sm text-gray-400 mb-2">這個單字的中文意思是？</p>
        <div className="text-4xl font-bold text-gray-800">{word.term}</div>
        {word.phonetic && <div className="text-gray-400 mt-2">{word.phonetic}</div>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map(opt => {
          let cls = 'bg-white border border-gray-200 text-gray-800'
          if (selected) {
            if (opt.id === word.id) cls = 'bg-green-100 border-green-400 text-green-800'
            else if (opt.id === selected.id) cls = 'bg-red-100 border-red-400 text-red-800'
          }
          return (
            <button key={opt.id} onClick={() => handleSelect(opt)}
              className={`rounded-xl px-4 py-4 text-sm font-medium text-left transition ${cls} ${!selected ? 'hover:border-indigo-400 cursor-pointer' : 'cursor-default'}`}>
              {opt.definition}
            </button>
          )
        })}
      </div>
    </div>
  )
}
