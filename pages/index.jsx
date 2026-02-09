import React, { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { transformSonarData, cleanPath, parseSonarDuplications } from '../utils/sonarDuplicationsParser'
import { copyTextToClipboard, downloadAsFile } from '../utils/clipboard'
import { SAMPLE_SMELLS_DATA, EXAMPLE_DUPLICATIONS_INPUT_STRING } from '../constants/sampleData'
import { MAX_INPUT_LENGTH, INPUT_SIZE_ERROR_MESSAGE } from '../constants/limits'
import CodeSmellsPanel from '../components/CodeSmellsPanel'
import DuplicationsPanel from '../components/DuplicationsPanel'
import Toast from '../components/Toast'

export default function SonarDataExtractor() {
  // Tab state
  const [activeTab, setActiveTab] = useState('smells')
  
  // Code Smells state
  const [inputData, setInputData] = useState('')
  const [processedData, setProcessedData] = useState(null)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [groupByPath, setGroupByPath] = useState(true)
  const [stats, setStats] = useState({ total: 0, groups: 0 })

  // Code Duplications state
  const [duplicationsInput, setDuplicationsInput] = useState('')
  const [duplicationsOutput, setDuplicationsOutput] = useState('')
  const [duplicationsError, setDuplicationsError] = useState('')
  const [duplicationsStatus, setDuplicationsStatus] = useState('')
  const [hasLoadedExample, setHasLoadedExample] = useState(false)
  const [userClearedData, setUserClearedData] = useState(false)
  const [toast, setToast] = useState({ message: '', variant: 'success' })
  const [isProcessingDuplications, setIsProcessingDuplications] = useState(false)

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ message, variant })
  }, [])

  const dismissToast = useCallback(() => {
    setToast((prev) => ({ ...prev, message: '' }))
  }, [])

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
      if (inputData.length > MAX_INPUT_LENGTH) {
        setError(INPUT_SIZE_ERROR_MESSAGE)
        setProcessedData(null)
        setStats({ total: 0, groups: 0 })
        setIsProcessing(false)
        return
      }

      const parsedData = JSON.parse(inputData)

      if (!Array.isArray(parsedData)) {
        throw new Error('Input must be a JSON array.')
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
      setError(err.message || 'Failed to process data.')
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
    setIsProcessingDuplications(true)

    try {
      if (!duplicationsInput.trim()) {
        setDuplicationsOutput('')
        setDuplicationsStatus('')
        setIsProcessingDuplications(false)
        return
      }
      if (duplicationsInput.length > MAX_INPUT_LENGTH) {
        setDuplicationsError(INPUT_SIZE_ERROR_MESSAGE)
        setDuplicationsOutput('')
        setDuplicationsStatus('Error: Input too large.')
        setIsProcessingDuplications(false)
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
      
      setDuplicationsStatus('Transformation complete.')
    } catch (err) {
      setDuplicationsError(err.message || 'Invalid JSON format.')
      setDuplicationsOutput('')
      setDuplicationsStatus('Error: Invalid JSON.')
    } finally {
      setIsProcessingDuplications(false)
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
      setDuplicationsInput(EXAMPLE_DUPLICATIONS_INPUT_STRING)
      setHasLoadedExample(true)
    }
  }, [activeTab, hasLoadedExample, duplicationsInput, userClearedData])

  // Load sample data
  const loadSampleData = () => {
    setInputData(JSON.stringify(SAMPLE_SMELLS_DATA, null, 2))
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
    setDuplicationsInput(EXAMPLE_DUPLICATIONS_INPUT_STRING)
    setUserClearedData(false)
  }

  // Clear duplications data
  const clearDuplications = () => {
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
    const ok = await copyTextToClipboard(duplicationsOutput)
    if (ok) showToast('Copied to clipboard.')
  }

  // Download duplications output as file
  const downloadDuplicationsFile = () => {
    if (!duplicationsOutput) return
    downloadAsFile(duplicationsOutput, 'duplications-data.json')
    showToast('File downloaded.')
  }

  // Format output for display (always JSON)
  const formatOutput = (data) => {
    if (!data) return ''
    return JSON.stringify(data, null, 2)
  }

  // Copy to clipboard
  const copyToClipboard = async () => {
    if (!processedData) return
    const text = formatOutput(processedData)
    const ok = await copyTextToClipboard(text)
    if (ok) showToast('Copied to clipboard.')
  }

  // Download as file
  const downloadFile = () => {
    if (!processedData) return
    downloadAsFile(formatOutput(processedData), 'sonar-data.json')
    showToast('File downloaded.')
  }

  return (
    <>
      <Head>
        <title>SonarQube Data Extractor</title>
        <meta name="description" content="Extract and transform SonarQube data for code smells and duplications analysis" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="alternate icon" href="/favicon.ico" />
      </Head>

      <div className="h-screen overflow-hidden flex flex-col bg-gray-900 text-gray-100">
        {/* Header */}
        <header className="flex-shrink-0 bg-gray-800 border-b border-gray-700 px-6 py-4 shadow-lg">
          <h1 className="text-2xl font-bold text-blue-400">SonarQube Data Extractor</h1>
          <p className="text-gray-400 mt-1">Extract and transform SonarQube data for code smells and duplications analysis</p>
        </header>

        {/* Tab Navigation */}
        <div className="flex-shrink-0 bg-gray-800 border-b border-gray-700 px-6">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('smells')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-all duration-300 ease-out ${
                activeTab === 'smells'
                  ? 'bg-gray-900 text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              }`}
            >
              Code Smells
            </button>
            <button
              onClick={() => setActiveTab('duplications')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-all duration-300 ease-out ${
                activeTab === 'duplications'
                  ? 'bg-gray-900 text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              }`}
            >
              Code Duplications
            </button>
          </div>
        </div>

        {/* Main Content - both panels mounted for smooth crossfade */}
        <main className="relative flex-1 min-h-0 overflow-hidden">
          <div
            className={`absolute inset-0 flex flex-col lg:flex-row overflow-hidden transition-opacity duration-300 ease-out ${
              activeTab === 'smells' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
            }`}
            aria-hidden={activeTab !== 'smells'}
          >
            <CodeSmellsPanel
              inputData={inputData}
              setInputData={setInputData}
              processedData={processedData}
              error={error}
              isProcessing={isProcessing}
              groupByPath={groupByPath}
              setGroupByPath={setGroupByPath}
              stats={stats}
              onLoadSample={loadSampleData}
              onClearAll={clearAll}
              onCopyToClipboard={copyToClipboard}
              onDownloadFile={downloadFile}
              formatOutput={formatOutput}
            />
          </div>
          <div
            className={`absolute inset-0 flex flex-col lg:flex-row overflow-hidden transition-opacity duration-300 ease-out ${
              activeTab === 'duplications' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
            }`}
            aria-hidden={activeTab !== 'duplications'}
          >
            <DuplicationsPanel
              duplicationsInput={duplicationsInput}
              setDuplicationsInput={setDuplicationsInput}
              duplicationsOutput={duplicationsOutput}
              duplicationsError={duplicationsError}
              duplicationsStatus={duplicationsStatus}
              isProcessing={isProcessingDuplications}
              onLoadExample={loadExampleDuplications}
              onClearAll={clearDuplications}
              onCopyToClipboard={copyDuplicationsToClipboard}
              onDownloadFile={downloadDuplicationsFile}
            />
          </div>
        </main>

        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={dismissToast}
        />
      </div>
    </>
  )
}
