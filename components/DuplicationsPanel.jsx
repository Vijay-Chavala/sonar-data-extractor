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
    <div className="flex flex-1 min-h-0 flex-col lg:flex-row w-full animate-fadeIn">
      <div className="flex-1 bg-gray-800 border-r border-gray-700 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-blue-400">Duplications Input</h2>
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
            className="flex-1 w-full p-4 bg-gray-700 border border-gray-600 rounded-xl text-gray-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            spellCheck={false}
          />

          {duplicationsError && (
            <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-xl text-red-300">
              <strong>Error:</strong> {duplicationsError}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 bg-gray-800 p-6 overflow-hidden">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-blue-400">Output</h2>
            <div className="flex gap-2">
              {isProcessing && (
                <div className="flex items-center text-blue-400 mr-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="ml-2 text-sm">Transforming...</span>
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
            className="flex-1 w-full p-4 bg-gray-700 border border-gray-600 rounded-xl text-gray-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            spellCheck={false}
          />

          {duplicationsStatus && (
            <div className={`mt-4 p-3 rounded-xl text-sm ${
              duplicationsStatus.includes('Error')
                ? 'bg-red-900/50 border border-red-700 text-red-300'
                : 'bg-green-900/50 border border-green-700 text-green-300'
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
