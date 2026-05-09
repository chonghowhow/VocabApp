export default function Login({ onLogin }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center max-w-sm w-full space-y-6">
        <div className="text-5xl">📚</div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">VocabApp</h1>
          <p className="text-gray-400 text-sm mt-2">跟著遺忘曲線，每天記住新單字</p>
        </div>
        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-xl py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="" />
          使用 Google 帳號登入
        </button>
        <p className="text-xs text-gray-300">登入後資料會自動在所有裝置同步</p>
      </div>
    </div>
  )
}
