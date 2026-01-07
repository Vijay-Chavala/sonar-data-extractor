import React, { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { transformSonarData, cleanPath, parseSonarDuplications } from '../utils/sonarDuplicationsParser'

export default function SonarDataExtractor() {
  // Tab state
  const [activeTab, setActiveTab] = useState('smells')
  
  // Code Smells state
  const [inputData, setInputData] = useState('')
  const [processedData, setProcessedData] = useState(null)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [groupByPath, setGroupByPath] = useState(true)
  const [groupByPath, setGroupByPath] = useState(false)
  const [stats, setStats] = useState({ total: 0, groups: 0 })

  // Code Duplications state
  const [duplicationsInput, setDuplicationsInput] = useState('')
  const [duplicationsOutput, setDuplicationsOutput] = useState('')
  const [duplicationsError, setDuplicationsError] = useState('')
  const [duplicationsStatus, setDuplicationsStatus] = useState('')
  const [hasLoadedExample, setHasLoadedExample] = useState(false)
  const [userClearedData, setUserClearedData] = useState(false)

  // Sample data for Code Smells demonstration
  const sampleData = [
    {
      "message": "Unused import should be removed",
      "component": "applaunch_IN_arkclam_admin_nextjs_repo:app/components/category-management/courses/CourseBasicForm.jsx",
      "line": 15,
      "severity": "info",
      "rule": "javascript:S1128"
    },
    {
      "message": "Variable name should be camelCase",
      "component": "my_project_repo:src/utils/helpers.js",
      "line": 23,
      "severity": "minor",
      "rule": "javascript:S117"
    },
    {
      "message": "Missing JSDoc comment",
      "component": "applaunch_IN_super_admin_repo:src/services/api.js",
      "line": 45,
      "severity": "info",
      "rule": "javascript:S1135"
    },
    {
      "message": "Function has too many parameters",
      "component": "shared_repo:app/utils/validation.js",
      "line": 12,
      "severity": "major",
      "rule": "javascript:S107"
    },
    {
      "message": "Use const instead of var",
      "component": "legacy_app:components/Header.jsx",
      "line": 8,
      "severity": "minor",
      "rule": "javascript:S6502"
    }
  ]

  // Example input data for Code Duplications (new format)
  const exampleDuplicationsInput = JSON.stringify({
    "duplications": [
      {
        "blocks": [
          {
            "from": 53,
            "size": 28,
            "_ref": "1"
          },
          {
            "from": 22,
            "size": 28,
            "_ref": "2"
          }
        ]
      }
    ],
    "files": {
      "1": {
        "key": "applaunch_IN_xtra_coaches_reactjs_repo:app/services/authApi.js",
        "name": "app/services/authApi.js",
        "uuid": "AZk86WnXwfz5kQs3JVnQ",
        "project": "applaunch_IN_xtra_coaches_reactjs_repo",
        "projectUuid": "AZkpAHmlQ-cK5nYoUXr9",
        "projectName": "xtra_coaches_reactjs_repo",
        "branch": "bugfix/XC-17"
      },
      "2": {
        "key": "applaunch_IN_xtra_coaches_reactjs_repo:app/hooks/useAuthApi.js",
        "name": "app/hooks/useAuthApi.js",
        "uuid": "AZk86WnXwfz5kQs3JVnA",
        "project": "applaunch_IN_xtra_coaches_reactjs_repo",
        "projectUuid": "AZkpAHmlQ-cK5nYoUXr9",
        "projectName": "xtra_coaches_reactjs_repo",
        "branch": "bugfix/XC-17"
      }
    }
  }, null, 2)



  // Data processing function
  const processData = useCallback(() => {
    setIsProcessing(true)
    setError('')

    try {
      if (!inputData.trim()) {
        setProcessedData(null)
        setStats({ total: 0, groups: 0 })
        setIsProcessing(false)
        return
      }

      const parsedData = JSON.parse(inputData)

      if (!Array.isArray(parsedData)) {
        throw new Error('Input must be a JSON array')
      }

      // Filter and transform data
      const filteredData = parsedData.map(item => ({
        message: item.message || '',
        path: cleanPath(item.component || item.path || ''),
        lineNumber: item.line || item.lineNumber || 0
      }))

      let result
      const newStats = { total: filteredData.length, groups: 0 }

      if (groupByPath) {
        // Group by path
        const grouped = {}
        filteredData.forEach(item => {
          const path = item.path || 'unknown'
          if (!grouped[path]) {
            grouped[path] = []
          }
          grouped[path].push({
            message: item.message,
            lineNumber: item.lineNumber
          })
        })
        result = grouped
        newStats.groups = Object.keys(grouped).length
      } else {
        // Return filtered data as single array
        result = filteredData
      }

      setProcessedData(result)
      setStats(newStats)

    } catch (err) {
      setError(err.message || 'Failed to process data')
      setProcessedData(null)
      setStats({ total: 0, groups: 0 })
    } finally {
      setIsProcessing(false)
    }
  }, [inputData, groupByPath])

  // Auto-process when input changes
  useEffect(() => {
    const timeoutId = setTimeout(processData, 500)
    return () => clearTimeout(timeoutId)
  }, [processData])

  // Process duplications data
  const processDuplicationsData = useCallback(() => {
    setDuplicationsError('')
    setDuplicationsStatus('')

    try {
      if (!duplicationsInput.trim()) {
        setDuplicationsOutput('')
        setDuplicationsStatus('')
        return
      }

      const parsedData = JSON.parse(duplicationsInput)
      
      // Check if the input has the new format (with duplications and files)
      if (parsedData.duplications && parsedData.files) {
        // Use the new parseSonarDuplications function
        const transformedData = parseSonarDuplications(parsedData)
        setDuplicationsOutput(JSON.stringify(transformedData, null, 2))
      } else {
        // Fall back to the legacy transformSonarData function
        const transformedData = transformSonarData(parsedData)
        setDuplicationsOutput(JSON.stringify(transformedData, null, 2))
      }
      
      setDuplicationsStatus('Transformation successful!')
    } catch (err) {
      setDuplicationsError(err.message || 'Invalid JSON format')
      setDuplicationsOutput('')
      setDuplicationsStatus('Error: Invalid JSON')
    }
  }, [duplicationsInput])

  // Auto-process duplications when input changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(processDuplicationsData, 300)
    return () => clearTimeout(timeoutId)
  }, [processDuplicationsData])

  // Load example duplications data on first visit to duplications tab
  useEffect(() => {
    if (activeTab === 'duplications' && !hasLoadedExample && !duplicationsInput && !userClearedData) {
      setDuplicationsInput(exampleDuplicationsInput)
      setHasLoadedExample(true)
    }
  }, [activeTab, hasLoadedExample, duplicationsInput, userClearedData, exampleDuplicationsInput])

  // Load sample data
  const loadSampleData = () => {
    setInputData(JSON.stringify(sampleData, null, 2))
  }

  // Clear all data
  const clearAll = () => {
    setInputData('')
    setProcessedData(null)
    setError('')
    setStats({ total: 0, groups: 0 })
  }

  // Load example duplications data
  const loadExampleDuplications = () => {
    setDuplicationsInput(exampleDuplicationsInput)
    setUserClearedData(false)
  }

  // Clear duplications data
  const clearDuplications = () => {
    console.log('Clearing duplications data...')
    setDuplicationsInput('')
    setDuplicationsOutput('')
    setDuplicationsError('')
    setDuplicationsStatus('')
    setHasLoadedExample(false)
    setUserClearedData(true)
  }

  // Copy duplications output to clipboard
  const copyDuplicationsToClipboard = async () => {
    if (!duplicationsOutput) return

    try {
      await navigator.clipboard.writeText(duplicationsOutput)
      alert('Copied to clipboard!')
    } catch (err) {
      const textArea = document.createElement('textarea')
      textArea.value = duplicationsOutput
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      alert('Copied to clipboard!')
    }
  }

  // Download duplications output as file
  const downloadDuplicationsFile = () => {
    if (!duplicationsOutput) return

    const blob = new Blob([duplicationsOutput], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = 'duplications-data.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Format output for display (always JSON)
  const formatOutput = (data) => {
    if (!data) return ''
    return JSON.stringify(data, null, 2)
    return JSON.stringify(data, null, 2)
  }

  // Copy to clipboard
  const copyToClipboard = async () => {
    if (!processedData) return

    try {
      await navigator.clipboard.writeText(formatOutput(processedData))
      // You could add a toast notification here
      alert('Copied to clipboard!')
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = formatOutput(processedData)
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      alert('Copied to clipboard!')
    }
  }

  // Download as file
  const downloadFile = () => {
    if (!processedData) return

    const content = formatOutput(processedData)
    const filename = 'code-smells-data.json'
    const filename = 'processed-data.json'

    const blob = new Blob([content], {
      type: 'application/json'
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <Head>
        <title>Code Smells Data Formatter & Analyzer</title>
        <meta name="description" content="Process and format JSON arrays with intelligent path cleaning and grouping functionality" />
        <title>SonarQube Data Extractor</title>
        <meta name="description" content="Extract and transform SonarQube data for code smells and duplications analysis" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/favicon.png" />
        <link rel="alternate icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-900 text-gray-100">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 shadow-lg">
          <h1 className="text-2xl font-bold text-blue-400">SonarQube Data Extractor</h1>
          <p className="text-gray-400 mt-1">Extract and transform SonarQube data for code analysis</p>
        </header>

        {/* Tab Navigation */}
        <div className="bg-gray-800 border-b border-gray-700 px-6">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('smells')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-colors duration-200 ${
                activeTab === 'smells'
                  ? 'bg-gray-900 text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              }`}
            >
              Code Smells Extractor
            </button>
            <button
              onClick={() => setActiveTab('duplications')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-colors duration-200 ${
                activeTab === 'duplications'
                  ? 'bg-gray-900 text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              }`}
            >
              Code Duplications Extractor
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex flex-col lg:flex-row h-[calc(100vh-140px)] relative">
          {activeTab === 'smells' ? (
            <div className="flex flex-col lg:flex-row w-full animate-fadeIn">
          {/* Left Panel - Input */}
          <div className="flex-1 bg-gray-800 border-r border-gray-700 p-6 overflow-hidden">
            <div className="h-full flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-blue-400">Input Data</h2>
                <div className="flex gap-2">
                  <button
                    onClick={loadSampleData}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg transition-colors duration-200"
                  >
                    Load Sample
                  </button>
                  <button
                    onClick={clearAll}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl shadow-lg transition-colors duration-200"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <textarea
                value={inputData}
                onChange={(e) => setInputData(e.target.value)}
                placeholder="Paste your JSON array here..."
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

          {/* Middle Panel - Actions */}
          <div className="w-full lg:w-80 bg-gray-800 border-r border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-blue-400 mb-6">Processing Options</h2>

            <div className="space-y-6">
              {/* Group by Path */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="groupByPath"
                  checked={groupByPath}
                  onChange={(e) => setGroupByPath(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label htmlFor="groupByPath" className="ml-2 text-sm text-gray-300">
                  Group by Path
                </label>
              </div>

              {/* Statistics */}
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

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={copyToClipboard}
                  disabled={!processedData}
                  className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl shadow-lg transition-colors duration-200"
                >
                  Copy to Clipboard
                </button>
                <button
                  onClick={downloadFile}
                  disabled={!processedData}
                  className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl shadow-lg transition-colors duration-200"
                >
                  Download File
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - Output */}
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
                {processedData ? formatOutput(processedData) : 'No data to display. Paste JSON array and it will be processed automatically.'}
              </pre>
            </div>
          </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row w-full animate-fadeIn">
              {/* Left Panel - Input */}
              <div className="flex-1 bg-gray-800 border-r border-gray-700 p-6 overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-blue-400">Input JSON</h2>
                    <div className="flex gap-2">
                      <button
                        onClick={loadExampleDuplications}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg transition-colors duration-200"
                      >
                        Load Example
                      </button>
                      <button
                        onClick={clearDuplications}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl shadow-lg transition-colors duration-200"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={duplicationsInput}
                    onChange={(e) => setDuplicationsInput(e.target.value)}
                    placeholder="Paste your SonarQube duplications JSON here..."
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

              {/* Right Panel - Output */}
              <div className="flex-1 bg-gray-800 p-6 overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-blue-400">Transformed Output</h2>
                    <div className="flex gap-2">
                      <button
                        onClick={copyDuplicationsToClipboard}
                        disabled={!duplicationsOutput}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl shadow-lg transition-colors duration-200"
                      >
                        Copy
                      </button>
                      <button
                        onClick={downloadDuplicationsFile}
                        disabled={!duplicationsOutput}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl shadow-lg transition-colors duration-200"
                      >
                        Download
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={duplicationsOutput}
                    readOnly
                    placeholder="Transformed JSON will appear here..."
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
          )}
        </main>
      </div>
    </>
  )
}
