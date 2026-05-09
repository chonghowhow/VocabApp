import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSet, saveSet, createId } from '../utils/storage'
import { isDueToday } from '../utils/srs'

export default function WordSetDetail({ uid }) {
  const { setId } = useParams()
  const [wordSet, setWordSet] = useState(null)
  const [term, setTerm] = useState('')
  const [definition, setDefinition] = useState('')
  const [phonetic, setPhonetic] = useState('')

  useEffect(() => {
    getSet(uid, setId).then(setWordSet)
  }, [uid, setId])

  async function handleAdd() {
    if (!term.trim() || !definition.trim()) return
    const word = { id: createId(), term: term.trim(), definition: definition.trim(), phonetic: phonetic.trim() }
    const updated = { ...wordSet, words: [...(wordSet.words || []), word] }
    await saveSet(uid, updated)
    setWordSet(updated)
    setTerm('')
    setDefinition('')
    setPhonetic('')
  }

  async function handleDelete(wordId) {
    const updated = { ...wordSet, words: wordSet.words.filter(w => w.id !== wordId) }
    await saveSet(uid, updated)
    setWordSet(updated)
  }

  if (!wordSet) return <div className="text-center text-gray-400 py-10">載入中...</div>

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/sets" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-2xl font-bold text-gray-800">{wordSet.name}</h1>
      </div>

      <Link
        to={`/study/${setId}`}
        className="block bg-indigo-600 text-white text-center py-3 rounded-xl font-medium hover:bg-indigo-700"
      >
        開始學習
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <h2 className="font-semibold text-gray-700">新增單字</h2>
        <input
          type="text"
          placeholder="單字（英文）"
          value={term}
          onChange={e => setTerm(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <input
          type="text"
          placeholder="定義（中文）"
          value={definition}
          onChange={e => setDefinition(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <input
          type="text"
          placeholder="音標（選填）"
          value={phonetic}
          onChange={e => setPhonetic(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button onClick={handleAdd} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-indigo-700">新增</button>
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold text-gray-700">{wordSet.words?.length || 0} 個單字</h2>
        {wordSet.words?.map(w => (
          <div key={w.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between">
            <div>
              <span className="font-medium text-gray-800">{w.term}</span>
              {w.phonetic && <span className="text-xs text-gray-400 ml-2">{w.phonetic}</span>}
              {isDueToday(w) && <span className="ml-2 text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">待複習</span>}
              <div className="text-sm text-gray-500">{w.definition}</div>
            </div>
            <button onClick={() => handleDelete(w.id)} className="text-sm text-red-400 hover:text-red-600 ml-3">刪除</button>
          </div>
        ))}
      </div>
    </div>
  )
}
