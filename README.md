# JSON Data Formatter & Analyzer

A modern, single-page web application for processing and formatting JSON arrays with intelligent path cleaning, specifically designed for code analysis data from tools like SonarQube.

## Features

- **Intelligent Path Cleaning**: Automatically removes project-specific prefixes like `applaunch_IN_*_repo:` from file paths
- **Path-Based Grouping**: Organize findings by file path for better readability
- **Multiple Output Formats**: JSON, Array, and Markdown export options
- **Real-time Processing**: Automatic processing with 500ms debounce
- **Responsive Design**: Works on desktop and tablet devices
- **Copy to Clipboard**: One-click copying of processed data
- **File Download**: Download processed data as JSON or Markdown files

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern web browser with JavaScript enabled

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Input Data Format

The application expects a JSON array of objects with the following structure:

```json
[
  {
    "message": "Unused import should be removed",
    "component": "applaunch_IN_project_repo:app/components/Component.jsx",
    "line": 15,
    "severity": "info",
    "rule": "javascript:S1128"
  }
]
```

### Processing Options

1. **Load Sample**: Click to populate the input with sample data
2. **Group by Path**: Toggle to organize results by file path
3. **Output Format**: Choose between JSON, Array, or Markdown formats

### Output Formats

- **JSON**: Pretty-printed JSON with proper indentation
- **Array**: JavaScript array format for programmatic use
- **Markdown**: Human-readable report with statistics and organized sections

## Path Cleaning Patterns

The application intelligently cleans file paths by removing common prefixes:

1. `applaunch_IN_*_repo:` patterns
2. General `*_repo:` patterns
3. Any remaining colon-separated prefixes (except URLs)
4. Leading path separators

## Sample Data

Click the "Load Sample" button to see the application in action with representative code analysis data.

## Technical Details

- **Framework**: Next.js 15 with JavaScript
- **Styling**: Tailwind CSS with dark theme
- **State Management**: React hooks (useState, useEffect, useCallback)
- **Processing**: Client-side JSON parsing and transformation
- **Export**: Modern Clipboard API with fallback support

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

This is a self-contained application with all functionality in a single file. To modify:

1. Edit `pages/index.jsx` for core functionality
2. Update `styles/globals.css` for global styles
3. Modify configuration in `tailwind.config.js` or `next.config.js` as needed

## License

MIT License - feel free to use and modify as needed.
