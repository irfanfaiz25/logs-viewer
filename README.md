# Log Viewer

A beautiful and intuitive log viewer for better readability and visualization of server logs.

## Features

- 📤 **Upload or Paste Logs** - Load logs via file upload or paste directly
- 🎨 **Color-Coded Levels** - Visual distinction for info, warn, error, debug
- 🔍 **Search & Filter** - Search by text, filter by level and HTTP method
- 📊 **Status Code Badges** - Quick visual feedback for HTTP responses
- ⏱️ **Response Time Display** - See performance metrics at a glance
- 🔗 **Request Grouping** - Group related logs by requestId
- 📱 **Expandable Details** - Click any log to see full JSON data
- ⚡ **Fast & Responsive** - Built with Next.js 15 and React

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Load Logs**: Upload a log file or paste logs directly
2. **Filter**: Use the search bar and dropdowns to filter logs
3. **Group**: Click "Group by Request" to see related logs together
4. **Expand**: Click any log entry to see full JSON details

## Future Plans

- Real-time log streaming via WebSocket
- Export filtered results
- Timeline view for request visualization
- Desktop app with Tauri
- Performance metrics dashboard
- Custom log format support

## Tech Stack

- Next.js 15
- TypeScript
- TailwindCSS
- React
