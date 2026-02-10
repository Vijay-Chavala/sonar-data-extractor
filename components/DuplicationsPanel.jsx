import Button from './Button'

function DuplicationsPanel({
  duplicationsInput,
  setDuplicationsInput,
  duplicationsOutput,
  duplicationsError,
  duplicationsStatus,
  isProcessing = false,
  onLoadExample,
  onClearAll,
  onCopyToClipboard,
  onDownloadFile
}) {
  return (
    <div className="flex flex-1 min-h-0 flex-col lg:flex-row w-full">
      <div className="flex-1 bg-slate-900/60 border-r border-slate-700/60 p-6 overflow-hidden opacity-0 animate-fade-in-up">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-200">Duplications Input</h2>
            <div className="flex gap-2">
              <Button variant="primary" onClick={onLoadExample}>
                Load Sample
              </Button>
              <Button variant="secondary" onClick={onClearAll}>
                Clear All
              </Button>
            </div>
          </div>

          <textarea
            value={duplicationsInput}
            onChange={(e) => setDuplicationsInput(e.target.value)}
            placeholder="Paste SonarQube duplications JSON (e.g. from duplications API)..."
            className="flex-1 w-full p-4 bg-slate-800/80 border border-slate-600/80 rounded-xl text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/40 transition-all duration-200 scrollbar-thin"
            spellCheck={false}
          />

          {duplicationsError && (
            <div className="mt-4 p-4 bg-red-950/50 border border-red-800/80 rounded-xl text-red-300 text-sm animate-fade-in">
              <strong>Error:</strong> {duplicationsError}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 bg-slate-900/60 p-6 overflow-hidden opacity-0 animate-fade-in-up animate-stagger-1">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-slate-200">Output</h2>
            <div className="flex gap-2 items-center">
              {isProcessing && (
                <div className="flex items-center text-sky-400 text-sm mr-1">
                  <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Transforming...
                </div>
              )}
              <Button
                variant="success"
                disabled={!duplicationsOutput || isProcessing}
                onClick={onCopyToClipboard}
              >
                Copy to Clipboard
              </Button>
              <Button
                variant="primary"
                disabled={!duplicationsOutput || isProcessing}
                onClick={onDownloadFile}
              >
                Download File
              </Button>
            </div>
          </div>

          <textarea
            value={duplicationsOutput}
            readOnly
            placeholder="Output appears here after transformation."
            className="flex-1 w-full p-4 bg-slate-800/80 border border-slate-600/80 rounded-xl text-slate-100 font-mono text-sm resize-none focus:outline-none scrollbar-thin transition-colors duration-200"
            spellCheck={false}
          />

          {duplicationsStatus && (
            <div className={`mt-4 p-3 rounded-xl text-sm animate-fade-in ${
              duplicationsStatus.includes('Error')
                ? 'bg-red-950/50 border border-red-800/80 text-red-300'
                : 'bg-slate-800/70 border border-slate-600/80 text-slate-200'
            }`}>
              {duplicationsStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DuplicationsPanel
