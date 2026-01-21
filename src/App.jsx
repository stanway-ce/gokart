import { useState, useCallback } from 'react'
import { parseAiMCSV } from './utils/csvParser'
import { getDefaultWeatherData } from './utils/weather'
import DropZone from './components/DropZone'
import Dashboard from './components/Dashboard'

/**
 * Main App Component
 * 
 * This is a simplified starting point. The full app has:
 * - SessionLibrary (multi-session comparison)
 * - CompareView (A/B session comparison)
 * - DayAnalysisView (day-wide analysis)
 * 
 * See the original kart-telemetry-analyzer.html for full implementation.
 */
function App() {
  const [sessions, setSessions] = useState([])
  const [activeSessionIdx, setActiveSessionIdx] = useState(0)
  const [error, setError] = useState(null)

  const handleFileLoad = useCallback((csvText, fileName) => {
    try {
      setError(null)
      const parsed = parseAiMCSV(csvText)
      
      if (parsed.data.length === 0) {
        throw new Error('No valid data rows found in CSV')
      }
      
      // Check for duplicates
      if (sessions.some(s => s.fileName === fileName)) {
        setError(`File "${fileName}" is already loaded`)
        return
      }
      
      setSessions(prev => {
        const newSessions = [...prev, {
          parsedData: parsed,
          fileName,
          weatherData: getDefaultWeatherData(),
          trackLocation: null
        }]
        setActiveSessionIdx(newSessions.length - 1)
        return newSessions
      })
    } catch (e) {
      setError(e.message)
    }
  }, [sessions])

  const handleReset = useCallback(() => {
    setSessions([])
    setActiveSessionIdx(0)
  }, [])

  const handleRemoveSession = useCallback((idx) => {
    setSessions(prev => {
      const newSessions = prev.filter((_, i) => i !== idx)
      if (activeSessionIdx >= newSessions.length) {
        setActiveSessionIdx(Math.max(0, newSessions.length - 1))
      }
      return newSessions
    })
  }, [activeSessionIdx])

  // Error display
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 flex items-center justify-center p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-400 mb-2">Error Loading File</h2>
          <p className="text-zinc-400 mb-4">{error}</p>
          <button 
            onClick={() => setError(null)} 
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // No sessions - show drop zone
  if (sessions.length === 0) {
    return <DropZone onFileLoad={handleFileLoad} multiple={true} />
  }

  const activeSession = sessions[activeSessionIdx]

  return (
    <div>
      {/* Session Selector Bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
          <span className="text-zinc-500 text-sm whitespace-nowrap">Sessions:</span>
          
          {sessions.map((s, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap cursor-pointer transition-all ${
                idx === activeSessionIdx
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700'
              }`}
              onClick={() => setActiveSessionIdx(idx)}
            >
              <span>
                {s.parsedData.metadata.racer || 'Driver'} - {s.parsedData.metadata.venue || s.fileName}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); handleRemoveSession(idx); }}
                className="ml-1 text-zinc-500 hover:text-red-400 transition-colors"
              >
                ×
              </button>
            </div>
          ))}
          
          <label className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-lg text-sm cursor-pointer border border-dashed border-zinc-600 whitespace-nowrap transition-colors">
            <input
              type="file"
              accept=".csv"
              multiple
              onChange={(e) => {
                Array.from(e.target.files).forEach(file => {
                  const reader = new FileReader()
                  reader.onload = (ev) => handleFileLoad(ev.target.result, file.name)
                  reader.readAsText(file)
                })
                e.target.value = ''
              }}
              className="hidden"
            />
            + Add Session
          </label>
        </div>
      </div>

      {/* Main Dashboard */}
      <Dashboard
        parsedData={activeSession.parsedData}
        fileName={activeSession.fileName}
        onReset={handleReset}
        sessionCount={sessions.length}
        weatherData={activeSession.weatherData}
        trackLocation={activeSession.trackLocation}
      />
    </div>
  )
}

export default App
