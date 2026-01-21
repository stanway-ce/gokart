/**
 * Weather and atmospheric data utilities
 */

// Calculate air density from temperature, humidity, and pressure
export function calculateAirDensity(tempC, humidityPct, pressureHPa) {
  const T = tempC + 273.15;
  const P = pressureHPa * 100;
  const RH = humidityPct / 100;
  
  const Es = 6.1078 * Math.pow(10, (7.5 * tempC) / (tempC + 237.3)) * 100;
  const Pv = RH * Es;
  const Pd = P - Pv;
  
  const Rd = 287.058;
  const Rv = 461.495;
  
  return (Pd / (Rd * T)) + (Pv / (Rv * T));
}

// Estimate track temperature based on air temp and solar radiation
export function estimateTrackTemperature(airTempC, solarRadiation, cloudCover) {
  const effectiveSolar = solarRadiation * (1 - cloudCover / 100 * 0.7);
  const trackTempIncrease = Math.min(40, effectiveSolar / 30);
  return airTempC + trackTempIncrease;
}

// Calculate density altitude
export function calculateDensityAltitude(pressureHPa, tempC) {
  const T = tempC + 273.15;
  const P = pressureHPa;
  const T0 = 288.15;
  const P0 = 1013.25;
  const L = 0.0065;
  
  const pressureAlt = (1 - Math.pow(P / P0, 0.190284)) * 145366.45 * 0.3048;
  const ISA_temp = T0 - L * pressureAlt;
  const tempDeviation = T - ISA_temp;
  const densityAlt = pressureAlt + (tempDeviation / L) * 120;
  
  return Math.round(densityAlt);
}

// Calculate engine power correction factor
export function calculatePowerCorrectionFactor(airDensity) {
  const standardDensity = 1.225;
  return airDensity / standardDensity;
}

// Fetch weather data from Open-Meteo API
export async function fetchWeatherData(latitude, longitude, dateTime) {
  if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
    return { error: 'Invalid GPS coordinates' };
  }
  
  const lat = parseFloat(latitude).toFixed(2);
  const lon = parseFloat(longitude).toFixed(2);
  
  let targetDate = dateTime instanceof Date && !isNaN(dateTime.getTime()) 
    ? dateTime 
    : new Date();
  
  const dateStr = targetDate.toISOString().split('T')[0];
  const hour = targetDate.getHours();
  
  const today = new Date();
  const daysDiff = Math.floor((today - targetDate) / (1000 * 60 * 60 * 24));
  
  let url;
  if (daysDiff > 5) {
    url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${dateStr}&end_date=${dateStr}&hourly=temperature_2m,relative_humidity_2m,surface_pressure,cloud_cover,direct_radiation&timezone=auto`;
  } else {
    url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,surface_pressure,cloud_cover,direct_radiation&timezone=auto&past_days=7&forecast_days=1`;
  }
  
  try {
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    
    if (!response.ok) {
      const errorText = await response.text();
      return { error: `API returned ${response.status}: ${errorText.substring(0, 100)}` };
    }
    
    const data = await response.json();
    
    if (!data.hourly || !data.hourly.time) {
      return { error: 'Invalid data structure from weather API' };
    }
    
    const times = data.hourly.time;
    const targetTime = `${dateStr}T${hour.toString().padStart(2, '0')}:00`;
    
    let idx = times.indexOf(targetTime);
    if (idx === -1) {
      idx = 0;
      let minDiff = Infinity;
      for (let i = 0; i < times.length; i++) {
        const diff = Math.abs(new Date(times[i]) - targetDate);
        if (diff < minDiff) {
          minDiff = diff;
          idx = i;
        }
      }
    }
    
    const airTemp = data.hourly.temperature_2m?.[idx];
    const humidity = data.hourly.relative_humidity_2m?.[idx] ?? 50;
    const pressure = data.hourly.surface_pressure?.[idx] ?? 1013;
    const cloudCover = data.hourly.cloud_cover?.[idx] ?? 30;
    const solarRadiation = data.hourly.direct_radiation?.[idx] ?? 400;
    
    if (airTemp === undefined || airTemp === null) {
      return { error: 'Temperature data not available for this date/location' };
    }
    
    const airDensity = calculateAirDensity(airTemp, humidity, pressure);
    const trackTemp = estimateTrackTemperature(airTemp, solarRadiation, cloudCover);
    const densityAltitude = calculateDensityAltitude(pressure, airTemp);
    const powerFactor = calculatePowerCorrectionFactor(airDensity);
    
    return {
      source: 'api',
      timestamp: times[idx],
      airTemp,
      humidity,
      pressure,
      cloudCover,
      solarRadiation,
      airDensity,
      trackTemp,
      densityAltitude,
      powerFactor,
      location: { latitude: parseFloat(lat), longitude: parseFloat(lon) }
    };
    
  } catch (err) {
    return { error: err.message || 'Network error' };
  }
}

// Get GPS location from telemetry data
export function getTrackLocation(data) {
  const gpsPoints = data.filter(d => 
    d['GPS Latitude'] && d['GPS Longitude'] && 
    d['GPS Latitude'] !== 0 && d['GPS Longitude'] !== 0
  );
  
  if (gpsPoints.length === 0) return null;
  
  const sumLat = gpsPoints.reduce((s, d) => s + d['GPS Latitude'], 0);
  const sumLon = gpsPoints.reduce((s, d) => s + d['GPS Longitude'], 0);
  
  return {
    latitude: sumLat / gpsPoints.length,
    longitude: sumLon / gpsPoints.length
  };
}

// Parse session date/time from metadata
export function parseSessionDateTime(metadata) {
  if (!metadata.date) return new Date();
  
  try {
    const dateStr = metadata.date.trim();
    const timeStr = (metadata.time || '12:00').trim();
    
    let year, month, day, hours = 12, minutes = 0;
    
    // Try DD/MM/YYYY format
    let dateParts = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (dateParts) [, day, month, year] = dateParts;
    
    // Try DD-MM-YYYY format
    if (!dateParts) {
      dateParts = dateStr.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
      if (dateParts) [, day, month, year] = dateParts;
    }
    
    // Try YYYY-MM-DD format
    if (!dateParts) {
      dateParts = dateStr.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (dateParts) [, year, month, day] = dateParts;
    }
    
    // Try DD.MM.YYYY format
    if (!dateParts) {
      dateParts = dateStr.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
      if (dateParts) [, day, month, year] = dateParts;
    }
    
    if (!dateParts) return new Date();
    
    // Parse time
    const timeParts = timeStr.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?/i);
    if (timeParts) {
      hours = parseInt(timeParts[1]);
      minutes = parseInt(timeParts[2]);
      const ampm = timeParts[4];
      if (ampm && ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
      if (ampm && ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
    }
    
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day), hours, minutes);
    
  } catch (e) {
    return new Date();
  }
}

// Default weather data structure
export function getDefaultWeatherData() {
  return {
    source: 'manual',
    airTemp: 25,
    humidity: 50,
    pressure: 1013,
    cloudCover: 20,
    solarRadiation: 500,
    airDensity: 1.184,
    trackTemp: 35,
    densityAltitude: 300,
    powerFactor: 0.967
  };
}
