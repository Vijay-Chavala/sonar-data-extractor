import Button from './Button'

function CodeSmellsPanel({
  inputData,
  setInputData,
  processedData,
  error,
  isProcessing,
  groupByPath,
  setGroupByPath,
  stats,
  onLoadSample,
  onClearAll,
  onCopyToClipboard,
  onDownloadFile,
  formatOutput
}) {
  return (
    <div className="flex flex-1 min-h-0 flex-col lg:flex-row w-full">
      <div className="flex-1 bg-slate-900/60 border-r border-slate-700/60 p-6 overflow-hidden opacity-0 animate-fade-in-up">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-200">Issues Input</h2>
            <div className="flex gap-2">
              <Button variant="primary" onClick={onLoadSample}>
                Load Sample
              </Button>
              <Button variant="secondary" onClick={onClearAll}>
                Clear All
              </Button>
            </div>
          </div>

          <textarea
            value={inputData}
            onChange={(e) => setInputData(e.target.value)}
            placeholder="Paste SonarQube issues JSON array (e.g. from issues/search API)..."
            className="flex-1 w-full p-4 bg-slate-800/80 border border-slate-600/80 rounded-xl text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/40 transition-all duration-200 scrollbar-thin"
            spellCheck={false}
          />

          {error && (
            <div className="mt-4 p-4 bg-red-950/50 border border-red-800/80 rounded-xl text-red-300 text-sm animate-fade-in">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-80 bg-slate-900/60 border-r border-slate-700/60 p-6 opacity-0 animate-fade-in-up animate-stagger-1">
        <h2 className="text-lg font-semibold text-slate-200 mb-6">Processing Options</h2>

        <div className="space-y-6">
          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              id="groupByPath"
              checked={groupByPath}
              onChange={(e) => setGroupByPath(e.target.checked)}
              className="w-4 h-4 text-sky-600 bg-slate-700 border-slate-600 rounded focus:ring-2 focus:ring-sky-500/50 focus:ring-offset-0 focus:ring-offset-slate-900 transition-colors"
            />
            <span className="ml-2 text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
              Group by file path
            </span>
          </label>

          <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/60">
            <h3 className="text-sm font-medium text-slate-400 mb-3">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Items:</span>
                <span className="text-sky-400 font-medium tabular-nums">{stats.total}</span>
              </div>
              {groupByPath && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Files Affected:</span>
                  <span className="text-sky-400 font-medium tabular-nums">{stats.groups}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Button
              variant="success"
              disabled={!processedData}
              onClick={onCopyToClipboard}
              className="w-full"
            >
              Copy to Clipboard
            </Button>
            <Button
              variant="primary"
              disabled={!processedData}
              onClick={onDownloadFile}
              className="w-full"
            >
              Download File
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-slate-900/60 p-6 overflow-hidden opacity-0 animate-fade-in-up animate-stagger-2">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-200">Output</h2>
            {isProcessing && (
              <div className="flex items-center text-sky-400 text-sm">
                <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </div>
            )}
          </div>

          <pre className="flex-1 w-full p-4 bg-slate-800/80 border border-slate-600/80 rounded-xl text-slate-100 font-mono text-sm overflow-auto whitespace-pre-wrap scrollbar-thin transition-colors duration-200">
            {processedData ? formatOutput(processedData) : 'Paste a SonarQube issues JSON array in the left panel to see output.'}
          </pre>
        </div>
      </div>
    </div>
  )
}

export default CodeSmellsPanel
