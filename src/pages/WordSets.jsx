import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getSets, saveSet, deleteSet, createId } from '../utils/storage'
import { sampleSet } from '../data/sampleWords'

export default function WordSets({ uid }) {
  const [sets, setSets] = useState([])
  const [newName, setNewName] = useState('')
  const [showInput, setShowInput] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSets(uid).then(s => { setSets(s); setLoading(false) })
  }, [uid])

  async function handleCreate() {
    if (!newName.trim()) return
    const s = { id: createId(), name: newName.trim(), words: [] }
    await saveSet(uid, s)
    setSets(await getSets(uid))
    setNewName('')
    setShowInput(false)
  }

  async function handleDelete(id) {
    if (!confirm('確定刪除這個字組？')) return
    await deleteSet(uid, id)
    setSets(await getSets(uid))
  }

  async function loadSample() {
    await saveSet(uid, sampleSet)
    setSets(await getSets(uid))
  }

  if (loading) return <div className="text-center py-20 text-gray-400">載入中...</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">我的字組</h1>
        <button
          onClick={() => setShowInput(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-700"
        >
          + 新增
        </button>
      </div>

      {showInput && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <input
            autoFocus
            type="text"
            placeholder="字組名稱"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <div className="flex gap-2">
            <button onClick={handleCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">建立</button>
            <button onClick={() => setShowInput(false)} className="text-gray-500 px-4 py-2 rounded-lg text-sm hover:bg-gray-100">取消</button>
          </div>
        </div>
      )}

      {sets.length === 0 && (
        <div className="text-center py-10 space-y-4">
          <p className="text-gray-400">還沒有字組</p>
          <button onClick={loadSample} className="text-indigo-600 text-sm underline">載入範例字組</button>
        </div>
      )}

      <div className="space-y-3">
        {sets.map(s => (
          <div key={s.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between">
            <Link to={`/sets/${s.id}`} className="flex-1">
              <div className="font-medium text-gray-800">{s.name}</div>
              <div className="text-sm text-gray-400">{s.words?.length || 0} 個單字</div>
            </Link>
            <div className="flex gap-2">
              <Link to={`/study/${s.id}`} className="text-sm text-indigo-600 font-medium hover:underline">學習</Link>
              <button onClick={() => handleDelete(s.id)} className="text-sm text-red-400 hover:text-red-600">刪除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
