import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet } from '../utils/storage'

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function Match() {
  const { setId } = useParams()
  const [terms, setTerms] = useState([])
  const [defs, setDefs] = useState([])
  const [selectedTerm, setSelectedTerm] = useState(null)
  const [selectedDef, setSelectedDef] = useState(null)
  const [matched, setMatched] = useState(new Set())
  const [wrong, setWrong] = useState(new Set())
  const [done, setDone] = useState(false)
  const [wordSet, setWordSet] = useState(null)

  function initGame(s) {
    const words = shuffle(s.words || []).slice(0, 8)
    setTerms(shuffle(words.map(w => ({ id: w.id, text: w.term }))))
    setDefs(shuffle(words.map(w => ({ id: w.id, text: w.definition }))))
    setSelectedTerm(null)
    setSelectedDef(null)
    setMatched(new Set())
    setWrong(new Set())
    setDone(false)
  }

  useEffect(() => {
    const s = getSet(setId)
    setWordSet(s)
    if (s) initGame(s)
  }, [setId])

  useEffect(() => {
    if (!selectedTerm || !selectedDef) return
    if (selectedTerm.id === selectedDef.id) {
      const newMatched = new Set([...matched, selectedTerm.id])
      setMatched(newMatched)
      setSelectedTerm(null)
      setSelectedDef(null)
      if (newMatched.size === terms.length) setDone(true)
    } else {
      const wrongKey = `${selectedTerm.id}-${selectedDef.id}`
      setWrong(new Set([wrongKey]))
      setTimeout(() => {
        setWrong(new Set())
        setSelectedTerm(null)
        setSelectedDef(null)
      }, 700)
    }
  }, [selectedTerm, selectedDef])

  function termClass(item) {
    if (matched.has(item.id)) return 'bg-green-100 border-green-400 text-green-700 opacity-50 pointer-events-none'
    if (wrong.has(`${item.id}-${selectedDef?.id}`)) return 'bg-red-100 border-red-400 text-red-700'
    if (selectedTerm?.id === item.id) return 'bg-indigo-100 border-indigo-500 text-indigo-800'
    return 'bg-white border-gray-200 text-gray-800 hover:border-indigo-400 cursor-pointer'
  }

  function defClass(item) {
    if (matched.has(item.id)) return 'bg-green-100 border-green-400 text-green-700 opacity-50 pointer-events-none'
    if (wrong.has(`${selectedTerm?.id}-${item.id}`)) return 'bg-red-100 border-red-400 text-red-700'
    if (selectedDef?.id === item.id) return 'bg-indigo-100 border-indigo-500 text-indigo-800'
    return 'bg-white border-gray-200 text-gray-800 hover:border-indigo-400 cursor-pointer'
  }

  if (done) return (
    <div className="text-center py-16 space-y-4">
      <div className="text-5xl">🎉</div>
      <h2 className="text-2xl font-bold text-gray-800">全部配對完成！</h2>
      <div className="flex gap-3 justify-center mt-4">
        <button onClick={() => initGame(wordSet)} className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm hover:bg-indigo-700">再玩一次</button>
        <Link to={`/study/${setId}`} className="bg-gray-100 text-gray-700 px-5 py-2 rounded-full text-sm hover:bg-gray-200">換模式</Link>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link to={`/study/${setId}`} className="text-gray-400 hover:text-gray-600">←</Link>
        <span className="text-sm text-gray-400">配對 {matched.size} / {terms.length}</span>
      </div>

      <p className="text-sm text-center text-gray-500">點選左側單字，再點選右側對應的中文</p>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {terms.map(item => (
            <button
              key={item.id}
              onClick={() => !matched.has(item.id) && setSelectedTerm(item)}
              className={`w-full rounded-xl border px-3 py-3 text-sm font-medium text-center transition ${termClass(item)}`}
            >
              {item.text}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {defs.map(item => (
            <button
              key={item.id}
              onClick={() => !matched.has(item.id) && setSelectedDef(item)}
              className={`w-full rounded-xl border px-3 py-3 text-sm font-medium text-center transition ${defClass(item)}`}
            >
              {item.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
