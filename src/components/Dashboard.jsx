import { useState, useMemo } from 'react'

/**
 * Main Dashboard Component
 * 
 * TODO: This is a placeholder. The full implementation includes:
 * - Tab navigation (Overview, Engine, Dynamics, Tyres, Track Map, Setup, Coaching)
 * - Lap time analysis
 * - RPM distribution charts
 * - Lambda/AFR analysis
 * - G-G diagram
 * - Track map with GPS data
 * - Setup recommendations
 * - AI coaching integration
 * 
 * See the original kart-telemetry-analyzer.html for the complete implementation.
 * Components to extract:
 * - LapTimesTab
 * - EngineTab
 * - DynamicsTab
 * - TyresTab
 * - TrackMapTab
 * - SetupTab
 * - CoachingTab
 */
function Dashboard({ parsedData, fileName, onReset, sessionCount, weatherData, trackLocation }) {
  const [activeTab, setActiveTab] = useState('overview')
  
  const { metadata, data, headers } = parsedData
  
  // Basic session stats
  const stats = useMemo(() => {
    const speeds = data.map(d => d['GPS Speed'] || 0).filter(s => s > 0)
    const rpms = data.map(d => d.RPM || 0).filter(r => r > 0)
    
    return {
      maxSpeed: speeds.length ? Math.max(...speeds) : 0,
      avgSpeed: speeds.length ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0,
      maxRPM: rpms.length ? Math.max(...rpms) : 0,
      avgRPM: rpms.length ? rpms.reduce((a, b) => a + b, 0) / rpms.length : 0,
      dataPoints: data.length,
      duration: metadata.duration || (data.length > 0 ? data[data.length - 1].Time : 0)
    }
  }, [data, metadata])

  const tabs = [
    { id: 'overview', label: '📊 Overview', icon: '📊' },
    { id: 'laps', label: '🏁 Laps', icon: '🏁' },
    { id: 'engine', label: '🔧 Engine', icon: '🔧' },
    { id: 'dynamics', label: '🎮 Dynamics', icon: '🎮' },
    { id: 'tyres', label: '🛞 Tyres', icon: '🛞' },
    { id: 'track', label: '🗺️ Track Map', icon: '🗺️' },
    { id: 'setup', label: '🔩 Setup', icon: '🔩' },
    { id: 'coaching', label: '🤖 Coaching', icon: '🤖' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {metadata.racer || 'Driver'} @ {metadata.venue || 'Track'}
            </h1>
            <p className="text-zinc-500 text-sm">
              {metadata.date} • {metadata.vehicle || 'Kart'} • {fileName}
            </p>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-400 text-sm"
          >
            ← Back to Upload
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Max Speed</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {stats.maxSpeed.toFixed(1)} <span className="text-sm text-zinc-500">km/h</span>
            </div>
          </div>
          <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Max RPM</div>
            <div className="text-2xl font-bold font-mono text-amber-400">
              {stats.maxRPM.toFixed(0)}
            </div>
          </div>
          <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Data Points</div>
            <div className="text-2xl font-bold font-mono text-cyan-400">
              {stats.dataPoints.toLocaleString()}
            </div>
          </div>
          <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Duration</div>
            <div className="text-2xl font-bold font-mono text-purple-400">
              {Math.floor(stats.duration / 60)}:{(stats.duration % 60).toFixed(0).padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-800/50 text-zinc-400 border border-zinc-700/50 hover:bg-zinc-700/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Placeholder */}
        <div className="bg-zinc-800/50 rounded-xl p-8 border border-zinc-700/50">
          <div className="text-center">
            <div className="text-6xl mb-4">🚧</div>
            <h2 className="text-xl font-bold text-white mb-2">
              {tabs.find(t => t.id === activeTab)?.label} Tab
            </h2>
            <p className="text-zinc-400 mb-4">
              This component needs to be extracted from the original HTML file.
            </p>
            <p className="text-zinc-500 text-sm">
              See <code className="bg-zinc-900 px-2 py-1 rounded">kart-telemetry-analyzer.html</code> for the full implementation.
            </p>
          </div>
        </div>

        {/* Available Headers Debug */}
        <div className="mt-6 bg-zinc-900/50 rounded-xl p-4 border border-zinc-700/50">
          <h3 className="text-sm font-bold text-zinc-400 mb-2">Available Data Columns</h3>
          <div className="flex flex-wrap gap-2">
            {headers.map(h => (
              <span key={h} className="px-2 py-1 bg-zinc-800 rounded text-xs text-zinc-500">
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
