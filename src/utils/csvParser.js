/**
 * CSV Parser for AiM data logger files
 * Handles various AiM CSV formats and extracts metadata + telemetry data
 */

export function parseAiMCSV(csvText) {
  csvText = csvText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = csvText.split('\n');
  const metadata = {};
  let dataStartIndex = 0;
  let headers = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const cells = line.split(',').map(c => c.replace(/"/g, '').trim());
    const firstCell = cells[0];
    const isDataHeader = firstCell === 'Time' && cells.length > 10 && (
      cells.includes('GPS Speed') || cells.includes('RPM') || cells.includes('AccelerometerX')
    );
    
    if (isDataHeader) {
      headers = cells;
      dataStartIndex = i + 1;
      
      const nextLine = lines[dataStartIndex]?.trim() || '';
      const nextFirstCell = nextLine.split(',')[0].replace(/"/g, '').trim();
      if (nextFirstCell === 's' || nextLine.includes('km/h') || nextLine.includes('deg')) {
        dataStartIndex++;
      }
      while (dataStartIndex < lines.length && !lines[dataStartIndex].trim()) {
        dataStartIndex++;
      }
      break;
    }
    
    const parts = line.split(',');
    const key = parts[0].replace(/"/g, '').trim();
    const value = parts.slice(1).map(v => v.replace(/"/g, '').trim()).join(',');
    
    if (key === 'Session') metadata.venue = value;
    if (key === 'Vehicle') metadata.vehicle = value;
    if (key === 'Racer') metadata.racer = value;
    if (key === 'Date') metadata.date = value;
    if (key === 'Time' && !metadata.time) metadata.time = value;
    if (key === 'Sample Rate') metadata.sampleRate = parseInt(value);
    if (key === 'Duration') metadata.duration = parseFloat(value);
    if (key === 'Beacon Markers') {
      const rawValues = parts.slice(1).join(',');
      const allValues = rawValues.split(/[,\s]+/).map(v => parseFloat(v.replace(/"/g, '').trim())).filter(v => !isNaN(v) && v > 0);
      metadata.beaconMarkers = allValues;
    }
  }
  
  const data = [];
  for (let i = dataStartIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = line.split(',').map(v => {
      const cleaned = v.replace(/"/g, '').trim();
      const num = parseFloat(cleaned);
      return isNaN(num) ? cleaned : num;
    });
    
    if (values.length >= headers.length - 2 && typeof values[0] === 'number' && values[0] >= 0) {
      const row = {};
      headers.forEach((h, idx) => {
        if (idx < values.length) row[h] = values[idx];
      });
      data.push(row);
    }
  }
  
  return { metadata, headers, data };
}
