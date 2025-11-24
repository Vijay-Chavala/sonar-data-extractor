import React, { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'

export default function JSONFormatter() {
  // State management
  const [inputData, setInputData] = useState('')
  const [processedData, setProcessedData] = useState(null)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [chunkSize, setChunkSize] = useState(20)
  const [groupByPath, setGroupByPath] = useState(false)
  const [outputFormat, setOutputFormat] = useState('json')
  const [stats, setStats] = useState({ total: 0, chunks: 0, groups: 0 })

  // Sample data for demonstration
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
      "rule": "javascript:S3500"
    }
  ]

  // Path cleaning function
  const cleanPath = useCallback((component) => {
    if (!component) return ''

    let cleanedPath = component

    // Remove applaunch_IN_*_repo: patterns
    cleanedPath = cleanedPath.replace(/applaunch_IN_[^:]*_repo:/, '')

    // Remove general *_repo: patterns
    cleanedPath = cleanedPath.replace(/[^:]*_repo:/, '')

    // Remove any remaining colon prefixes (except http/https)
    if (!cleanedPath.startsWith('http://') && !cleanedPath.startsWith('https://')) {
      cleanedPath = cleanedPath.replace(/^[^:]*:/, '')
    }

    // Remove leading slashes
    cleanedPath = cleanedPath.replace(/^\/+/, '')

    return cleanedPath
  }, [])

  // Data processing function
  const processData = useCallback(() => {
    setIsProcessing(true)
    setError('')

    try {
      if (!inputData.trim()) {
        setProcessedData(null)
        setStats({ total: 0, chunks: 0, groups: 0 })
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
      const newStats = { total: filteredData.length, chunks: 0, groups: 0 }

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
        // Chunk data
        result = []
        for (let i = 0; i < filteredData.length; i += chunkSize) {
          result.push(filteredData.slice(i, i + chunkSize))
        }
        newStats.chunks = result.length
      }

      setProcessedData(result)
      setStats(newStats)

    } catch (err) {
      setError(err.message || 'Failed to process data')
      setProcessedData(null)
      setStats({ total: 0, chunks: 0, groups: 0 })
    } finally {
      setIsProcessing(false)
    }
  }, [inputData, chunkSize, groupByPath, cleanPath])

  // Auto-process when input changes
  useEffect(() => {
    const timeoutId = setTimeout(processData, 500)
    return () => clearTimeout(timeoutId)
  }, [processData])

  // Load sample data
  const loadSampleData = () => {
    setInputData(JSON.stringify(sampleData, null, 2))
  }

  // Clear all data
  const clearAll = () => {
    setInputData('')
    setProcessedData(null)
    setError('')
    setStats({ total: 0, chunks: 0, groups: 0 })
  }

  // Format output for display
  const formatOutput = (data) => {
    if (!data) return ''

    switch (outputFormat) {
      case 'json':
        return JSON.stringify(data, null, 2)
      case 'array':
        return `[\n${JSON.stringify(data, null, 2).slice(1, -1)}\n]`
      case 'markdown':
        if (groupByPath) {
          let md = '# Code Analysis Report\n\n'
          md += `**Total Issues:** ${stats.total}\n`
          md += `**Files Affected:** ${stats.groups}\n\n`

          Object.entries(data).forEach(([path, issues]) => {
            md += `## ${path}\n\n`
            issues.forEach((issue, index) => {
              md += `${index + 1}. **Line ${issue.lineNumber}**: ${issue.message}\n`
            })
            md += '\n'
          })
          return md
        } else {
          let md = '# Code Analysis Report\n\n'
          md += `**Total Issues:** ${stats.total}\n`
          md += `**Chunks:** ${stats.chunks}\n\n`

          data.forEach((chunk, chunkIndex) => {
            md += `## Chunk ${chunkIndex + 1}\n\n`
            chunk.forEach((issue, issueIndex) => {
              md += `${issueIndex + 1}. **${issue.path}** (Line ${issue.lineNumber}): ${issue.message}\n`
            })
            md += '\n'
          })
          return md
        }
      default:
        return JSON.stringify(data, null, 2)
    }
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
    const filename = outputFormat === 'markdown' ? 'analysis-report.md' : 'code-smells-data.json'

    const blob = new Blob([content], {
      type: outputFormat === 'markdown' ? 'text/markdown' : 'application/json'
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
        <meta name="description" content="Process and format JSON arrays with intelligent path cleaning and data transformation" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.png" />
      </Head>

      <div className="min-h-screen bg-gray-900 text-gray-100">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 shadow-lg">
          <h1 className="text-2xl font-bold text-blue-400">JSON Data Formatter & Analyzer</h1>
          <p className="text-gray-400 mt-1">Process code analysis data with intelligent path cleaning and formatting</p>
        </header>

        {/* Main Content */}
        <main className="flex flex-col lg:flex-row h-[calc(100vh-80px)]">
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
              {/* Chunk Size */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Items per Chunk
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={groupByPath}
                />
              </div>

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

              {/* Output Format */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Output Format
                </label>
                <div className="flex gap-2">
                  {['json', 'array', 'markdown'].map((format) => (
                    <button
                      key={format}
                      onClick={() => setOutputFormat(format)}
                      className={`px-4 py-2 rounded-xl shadow-lg transition-colors duration-200 capitalize ${
                        outputFormat === format
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>

              {/* Statistics */}
              <div className="bg-gray-700 rounded-xl p-4">
                <h3 className="text-sm font-medium text-gray-300 mb-3">Statistics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Items:</span>
                    <span className="text-blue-400 font-medium">{stats.total}</span>
                  </div>
                  {groupByPath ? (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Groups:</span>
                      <span className="text-blue-400 font-medium">{stats.groups}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Chunks:</span>
                      <span className="text-blue-400 font-medium">{stats.chunks}</span>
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
        </main>
      </div>
    </>
  )
}
