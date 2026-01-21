import { useState, useCallback } from 'react'

/**
 * File upload drop zone component
 * Supports drag & drop and click to browse
 */
function DropZone({ onFileLoad, multiple = false }) {
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    
    const files = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith('.csv'))
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (ev) => onFileLoad(ev.target.result, file.name)
      reader.readAsText(file)
    })
  }, [onFileLoad])

  const handleFileChange = useCallback((e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (ev) => onFileLoad(ev.target.result, file.name)
      reader.readAsText(file)
    })
    e.target.value = ''
  }, [onFileLoad])

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 flex items-center justify-center p-6">
      <div
        className={`drop-zone max-w-xl w-full border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
          dragOver 
            ? 'drag-over border-emerald-500 bg-emerald-500/10' 
            : 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-900/50'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".csv"
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
        />
        
        <div className="text-6xl mb-4">🏎️</div>
        <h1 className="text-2xl font-bold text-white mb-2">Kart Telemetry Analyzer</h1>
        <p className="text-zinc-400 mb-6">
          Drop your AiM CSV file here or click to browse
        </p>
        
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm">
          <span>📁</span>
          <span>Supports AiM RS3, Solo 2, MyChron data exports</span>
        </div>
        
        <div className="mt-8 pt-6 border-t border-zinc-800">
          <p className="text-zinc-500 text-sm">
            Features: Lap Analysis • Track Map • Engine Data • Dynamics • Setup Recommendations
          </p>
        </div>
      </div>
    </div>
  )
}

export default DropZone
