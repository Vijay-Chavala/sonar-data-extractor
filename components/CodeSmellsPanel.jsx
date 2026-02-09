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
    <div className="flex flex-1 min-h-0 flex-col lg:flex-row w-full animate-fadeIn">
      <div className="flex-1 bg-gray-800 border-r border-gray-700 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-blue-400">Issues Input</h2>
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
            className="flex-1 w-full p-4 bg-gray-700 border border-gray-600 rounded-xl text-gray-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            spellCheck={false}
          />

          {error && (
            <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-xl text-red-300">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-80 bg-gray-800 border-r border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-blue-400 mb-6">Processing Options</h2>

        <div className="space-y-6">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="groupByPath"
              checked={groupByPath}
              onChange={(e) => setGroupByPath(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
            <label htmlFor="groupByPath" className="ml-2 text-sm text-gray-300">
              Group by file path
            </label>
          </div>

          <div className="bg-gray-700 rounded-xl p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-3">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Total Items:</span>
                <span className="text-blue-400 font-medium">{stats.total}</span>
              </div>
              {groupByPath && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Files Affected:</span>
                  <span className="text-blue-400 font-medium">{stats.groups}</span>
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

      <div className="flex-1 bg-gray-800 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-blue-400">Output</h2>
            {isProcessing && (
              <div className="flex items-center text-blue-400">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </div>
            )}
          </div>

          <pre className="flex-1 w-full p-4 bg-gray-700 border border-gray-600 rounded-xl text-gray-100 font-mono text-sm overflow-auto whitespace-pre-wrap">
            {processedData ? formatOutput(processedData) : 'Paste a SonarQube issues JSON array in the left panel to see output.'}
          </pre>
        </div>
      </div>
    </div>
  )
}

export default CodeSmellsPanel
