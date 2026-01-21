# Kart Telemetry Analyzer

A React-based telemetry analysis tool for AiM data loggers used in karting.

## Features

- 📊 CSV Import for AiM data logger files
- 🏎️ Lap time analysis with automatic detection
- 🗺️ GPS Track Map visualization
- 📈 Engine RPM, Lambda, and temperature analysis
- 🎮 Vehicle dynamics (G-G diagram, understeer/oversteer)
- 🔩 Setup recommendations
- ⚖️ Session comparison (A/B compare)
- 📅 Day analysis (all sessions)
- 📊 Session library (multi-session benchmark)
- 🌤️ Weather data integration

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
/src
  /components      # React components
    Dashboard.jsx  # Main dashboard view
    DropZone.jsx   # File upload component
    TrackMap.jsx   # GPS track visualization
    ...
  /hooks           # Custom React hooks
  /utils           # Utility functions
    csvParser.js   # AiM CSV parser
    dataAccessors.js # Flexible column access
    weather.js     # Weather API integration
  App.jsx          # Main app component
  main.jsx         # Entry point
```

## Converting from Single HTML

The original app is in `kart-telemetry-analyzer.html` (single file).
This React project structure allows for:

1. Better code organization
2. Easier maintenance in Cursor/VS Code
3. Proper git diffs
4. Build optimizations

To complete the conversion:
1. Extract each major component from the HTML file
2. Create separate `.jsx` files for each
3. Import utilities from `./utils`
4. Update imports in App.jsx

## GitHub Pages Deployment

```bash
npm run build
# Deploy the /dist folder to GitHub Pages
```

Or use GitHub Actions for automatic deployment on push.

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Open-Meteo API (weather data)
