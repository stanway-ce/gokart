/**
 * Data accessor helpers for flexible column access
 * Handles different naming conventions across AiM logger versions
 */

export function getVal(row, ...keys) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
      return row[key];
    }
  }
  return 0;
}

export function getTemp(row) {
  // Try EGT-specific columns first, avoid generic 'Temp' which could be Logger Temperature
  const val = getVal(row, 'Exhaust Temp', 'EGT', 'Exhaust Gas Temp', 'Exhaust Temperature');
  if (val !== null && val !== undefined && val !== 0) return val;
  
  // Only use generic 'Temperature' if it's clearly engine-related (>100°C)
  const genericTemp = getVal(row, 'Temperature', 'Temp');
  if (genericTemp !== null && genericTemp > 100) return genericTemp;
  
  return 0;
}

export function getCHT(row) {
  return getVal(row, 'Head Temp', 'CHT', 'Cylinder Temp', 'Cylinder Head Temp');
}

export function getLoggerTemp(row) {
  return getVal(row, 'Logger Temperature', 'Logger Temp', 'Internal Temp');
}

export function getSteering(row) {
  return getVal(row, 'Steering Angle', 'Steering', 'SteeringAngle');
}

export function getLatG(row) {
  return getVal(row, 'AccelerometerY', 'GPS LatAcc', 'Lat G', 'LatG');
}

export function getLonG(row) {
  return getVal(row, 'AccelerometerX', 'GPS LonAcc', 'Lon G', 'LonG');
}

export function getLambda(row) {
  return getVal(row, 'LCU1 Lambda', 'Lambda', 'LCU Lambda', 'O2 Lambda');
}

export function getAFR(row) {
  return getVal(row, 'LCU1 AFR', 'AFR', 'Air Fuel Ratio', 'A/F');
}

export function getLambdaTemp(row) {
  return getVal(row, 'LCU1 LmdTmp', 'Lambda Temp', 'O2 Temp');
}

export function getYawRate(row) {
  return getVal(row, 'GyroZ', 'GPS Gyro', 'Yaw Rate', 'YawRate', 'Gyro Z');
}
