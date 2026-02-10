import React, { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { transformSonarData, cleanPath, parseSonarDuplications } from '../utils/sonarDuplicationsParser'
import { copyTextToClipboard, downloadAsFile } from '../utils/clipboard'

const APP_TITLE = 'SonarQube Data Extractor'
const APP_DESCRIPTION = 'Extract and transform SonarQube data for code smells and duplications analysis'
import { SAMPLE_SMELLS_DATA, EXAMPLE_DUPLICATIONS_INPUT_STRING } from '../constants/sampleData'
import { MAX_INPUT_LENGTH, INPUT_SIZE_ERROR_MESSAGE } from '../constants/limits'
import CodeSmellsPanel from '../components/CodeSmellsPanel'
import DuplicationsPanel from '../components/DuplicationsPanel'
import Toast from '../components/Toast'

export default function SonarDataExtractor() {
  const [activeTab, setActiveTab] = useState('smells')

  const [inputData, setInputData] = useState('')
  const [processedData, setProcessedData] = useState(null)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [groupByPath, setGroupByPath] = useState(true)
  const [stats, setStats] = useState({ total: 0, groups: 0 })

  const [duplicationsInput, setDuplicationsInput] = useState('')
  const [duplicationsOutput, setDuplicationsOutput] = useState('')
  const [duplicationsError, setDuplicationsError] = useState('')
  const [duplicationsStatus, setDuplicationsStatus] = useState('')
  const [toast, setToast] = useState({ message: '', variant: 'success' })
  const [isProcessingDuplications, setIsProcessingDuplications] = useState(false)

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ message, variant })
  }, [])

  const dismissToast = useCallback(() => {
    setToast((prev) => ({ ...prev, message: '' }))
  }, [])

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

      const filteredData = parsedData.map(item => ({
        message: item.message || '',
        path: cleanPath(item.component || item.path || ''),
        lineNumber: item.line || item.lineNumber || 0
      }))

      let result
      const newStats = { total: filteredData.length, groups: 0 }

      if (groupByPath) {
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

  useEffect(() => {
    const timeoutId = setTimeout(processData, 500)
    return () => clearTimeout(timeoutId)
  }, [processData])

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

      if (parsedData.duplications && parsedData.files) {
        const transformedData = parseSonarDuplications(parsedData)
        setDuplicationsOutput(JSON.stringify(transformedData, null, 2))
      } else {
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

  useEffect(() => {
    const timeoutId = setTimeout(processDuplicationsData, 300)
    return () => clearTimeout(timeoutId)
  }, [processDuplicationsData])

  const loadSampleData = () => {
    setInputData(JSON.stringify(SAMPLE_SMELLS_DATA, null, 2))
  }

  const clearAll = () => {
    setInputData('')
    setProcessedData(null)
    setError('')
    setStats({ total: 0, groups: 0 })
  }

  const loadExampleDuplications = () => {
    setDuplicationsInput(EXAMPLE_DUPLICATIONS_INPUT_STRING)
  }

  const clearDuplications = () => {
    setDuplicationsInput('')
    setDuplicationsOutput('')
    setDuplicationsError('')
    setDuplicationsStatus('')
  }

  const copyDuplicationsToClipboard = async () => {
    if (!duplicationsOutput) return
    const ok = await copyTextToClipboard(duplicationsOutput)
    if (ok) showToast('Copied to clipboard.')
  }

  const downloadDuplicationsFile = () => {
    if (!duplicationsOutput) return
    downloadAsFile(duplicationsOutput, 'duplications-data.json')
    showToast('File downloaded.')
  }

  const formatOutput = (data) => {
    if (!data) return ''
    return JSON.stringify(data, null, 2)
  }

  const copyToClipboard = async () => {
    if (!processedData) return
    const text = formatOutput(processedData)
    const ok = await copyTextToClipboard(text)
    if (ok) showToast('Copied to clipboard.')
  }

  const downloadFile = () => {
    if (!processedData) return
    downloadAsFile(formatOutput(processedData), 'sonar-data.json')
    showToast('File downloaded.')
  }

  return (
    <>
      <Head>
        <title>{APP_TITLE}</title>
        <meta name="description" content={APP_DESCRIPTION} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={APP_TITLE} />
        <meta property="og:description" content={APP_DESCRIPTION} />
        <meta property="og:image" content="/favicon.png" />
        <meta property="og:image:type" content="image/png" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={APP_TITLE} />
        <meta name="twitter:description" content={APP_DESCRIPTION} />
        <meta name="twitter:image" content="/favicon.png" />
      </Head>

      <div className="h-screen overflow-hidden flex flex-col bg-slate-950 text-slate-100 font-sans">
        <header className="flex-shrink-0 bg-slate-900/95 border-b border-slate-700/80 px-6 py-4 shadow-panel backdrop-blur-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.png"
              alt=""
              width={40}
              height={40}
              className="flex-shrink-0"
              aria-hidden
            />
            <div>
              <h1 className="text-2xl font-bold text-sky-400 tracking-tight">
                SonarQube Data Extractor
              </h1>
              <p className="text-slate-400 mt-1 text-sm">
                Extract and transform SonarQube data for code smells and duplications analysis
              </p>
            </div>
          </div>
        </header>

        <div className="flex-shrink-0 bg-slate-900/80 border-b border-slate-700/80 px-6 backdrop-blur-sm">
          <div className="flex gap-1" role="tablist" aria-label="Section tabs">
            <button
              role="tab"
              aria-selected={activeTab === 'smells'}
              aria-controls="panel-smells"
              id="tab-smells"
              onClick={() => setActiveTab('smells')}
              className={`relative px-6 py-3.5 text-sm font-medium rounded-t-lg transition-all duration-200 ease-out ${
                activeTab === 'smells'
                  ? 'text-sky-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              Code Smells
              {activeTab === 'smells' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500 rounded-full origin-left animate-tab-slide"
                  aria-hidden
                />
              )}
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'duplications'}
              aria-controls="panel-duplications"
              id="tab-duplications"
              onClick={() => setActiveTab('duplications')}
              className={`relative px-6 py-3.5 text-sm font-medium rounded-t-lg transition-all duration-200 ease-out ${
                activeTab === 'duplications'
                  ? 'text-sky-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              Code Duplications
              {activeTab === 'duplications' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500 rounded-full origin-left animate-tab-slide"
                  aria-hidden
                />
              )}
            </button>
          </div>
        </div>

        <main className="relative flex-1 min-h-0 overflow-hidden">
          <div
            id="panel-smells"
            role="tabpanel"
            aria-labelledby="tab-smells"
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
            id="panel-duplications"
            role="tabpanel"
            aria-labelledby="tab-duplications"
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
