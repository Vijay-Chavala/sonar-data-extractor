/**
 * Utility function to clean file paths by removing project-specific prefixes
 * 
 * @param {string} component - The component path to clean
 * @returns {string} Cleaned path
 */
export function cleanPath(component) {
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
}

/**
 * Utility function to parse SonarQube API response for duplications
 * Returns clean, structured data suitable for rendering in a UI
 * 
 * @param {Object} sonarResponse - The raw SonarQube duplication response object
 * @param {Array} sonarResponse.duplications - Array of duplication objects
 * @param {Object} sonarResponse.files - Object mapping file references to file info
 * @returns {Array} Array of objects with path and lines properties
 */
export function parseSonarDuplications(sonarResponse) {
  if (!sonarResponse || !sonarResponse.duplications || !Array.isArray(sonarResponse.duplications)) {
    return []
  }

  const result = []

  // Process each duplication group
  for (const duplication of sonarResponse.duplications) {
    if (!duplication.blocks || !Array.isArray(duplication.blocks)) {
      continue
    }

    // Process each block in the duplication
    for (const block of duplication.blocks) {
      if (!block._ref || !block.from || !block.size) {
        continue
      }

      // Get file path from files object (support numeric or string _ref)
      const refKey = String(block._ref)
      const fileRef = sonarResponse.files?.[refKey]
      if (!fileRef || !fileRef.name) {
        continue
      }

      // Calculate line range: from to (from + size)
      const to = block.from + block.size
      const lines = `${block.from}-${to}`

      result.push({
        path: fileRef.name,
        lines: lines
      })
    }
  }

  return result
}

/**
 * Legacy function to maintain backward compatibility
 * Transforms the old SonarQube components API response format
 * 
 * @param {Array|Object} inputData - SonarQube components API response
 * @returns {Object} Transformed data with duplication_details
 */
export function transformSonarData(inputData) {
  const duplicationDetails = []
  
  // Handle different input data structures
  let components = []
  
  // If input is not an array, wrap it in an array
  const dataArray = Array.isArray(inputData) ? inputData : [inputData]
  
  if (Array.isArray(dataArray)) {
    // Check if it's the components API response structure
    if (dataArray[0] && dataArray[0].components) {
      components = dataArray[0].components
    } else {
      // Direct array of components
      components = dataArray
    }
  }
  
  for (const item of components) {
    let duplicatedLinesValue = 0
    
    // Check for duplicated_lines metric
    for (const measure of item.measures || []) {
      if (measure.metric === 'duplicated_lines') {
        duplicatedLinesValue = parseInt(measure.value || '0', 10)
        break
      }
    }
    
    if (duplicatedLinesValue === 0) {
      continue
    }
    
    const filePath = item.path ?? ''
    const duplicatedBlocks = []
    
    // Check if we have detailed duplication information
    if (item.duplications && item.duplications.length > 0) {
      // Process detailed duplications
      for (const duplication of item.duplications) {
        const mainFileRangeBlock = duplication.blocks?.[0]
        if (!mainFileRangeBlock) continue

        const mainTo = mainFileRangeBlock.to ?? mainFileRangeBlock.from + (mainFileRangeBlock.size ?? 0)
        const mainLines = `${mainFileRangeBlock.from}-${mainTo}`
        const duplicatedBy = []
        
        for (const dupFile of duplication.duplicatedFiles || []) {
          const dupFileKey = dupFile.key
          const dupFilePath = dupFileKey.split(':').pop()
            
          // Handle multiple blocks for the same file
          const dupFileBlocks = dupFile.blocks || []
          if (dupFileBlocks.length > 0) {
            const linesArray = dupFileBlocks.map(block => {
              const blockTo = block.to ?? block.from + (block.size ?? 0)
              return `${block.from}-${blockTo}`
            })
            const linesString = linesArray.join(', ')
            
            duplicatedBy.push({
              file_path: dupFilePath,
              lines: linesString
            })
          }
        }
        
        duplicatedBlocks.push({
          lines: mainLines,
          duplicated_by: duplicatedBy
        })
      }
    } else {
      // No detailed duplication info available - create summary structure
      // Based on the available metrics, create a meaningful placeholder
      duplicatedBlocks.push({
        lines: `1-${duplicatedLinesValue} (estimated range)`,
        duplicated_by: [
          {
            file_path: "Multiple files (detailed data requires /api/duplications/show)",
            lines: "N/A"
          }
        ]
      })
    }
    
    duplicationDetails.push({
      file_path: filePath,
      duplicated_lines: duplicatedLinesValue,
      duplicated_blocks: duplicatedBlocks
    })
  }
  
  return {
    duplication_details: duplicationDetails
  }
}
