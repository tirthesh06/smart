
// Fixed Campus Center Coordinates as per specification
export const CAMPUS_LAT = 18.25702487539297;
export const CAMPUS_LNG = 75.72006364307657;
export const ALLOWED_RADIUS = 50; // meters - Tight limit for classroom-specific presence

/**
 * Calculates the distance between two points in meters using the Haversine formula.
 */
export const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Earth's radius in meters
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Returns the actual distance from the student to the campus center in meters.
 */
export const calculateDistanceToCampus = (userCoords: { latitude: number; longitude: number }): number => {
  return getDistance(userCoords.latitude, userCoords.longitude, CAMPUS_LAT, CAMPUS_LNG);
};

/**
 * Checks if a geographical point is within the allowed radius of the campus center.
 */
export const isWithinGeofence = (userCoords: { latitude: number; longitude: number }): boolean => {
  const distance = calculateDistanceToCampus(userCoords);
  return distance <= ALLOWED_RADIUS;
};

// Polygon kept for visual reference if needed by mapping components
export const CAMPUS_POLYGON = [
  { latitude: 18.25815, longitude: 75.71890 },
  { latitude: 18.25745, longitude: 75.72242 },
  { latitude: 18.25435, longitude: 75.72175 },
  { latitude: 18.25525, longitude: 75.71830 },
];
