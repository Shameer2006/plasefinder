export const NEW_YEAR_LOCATIONS = [
  {
    name: 'Sydney Harbour',
    lat: -33.87678915076975,
    lng: 151.2087722813883,
    country: 'AU',
    heading: 193,
    pitch: 5,
    panoId: 'Xvl5k5xuC5znGU9hhjdduA',
  },
  {
    name: 'Downtown Dubai',
    lat: 25.19828141435641,
    lng: 55.27154560081362,
    country: 'AE',
    heading: 230,
    pitch: 5,
    panoId: 'QcwbcWBkJAGkaPyoypny9Q',
  },
  {
    name: 'Times Square',
    lat: 40.758,
    lng: -73.9855,
    country: 'US',
    heading: 210,
    pitch: 5,
  },
  {
    name: 'Chennai Marina',
    lat: 13.05333668436605,
    lng: 80.27663327464651,
    country: 'IN',
    heading: 94,
    pitch: 5,
    panoId: 'KQ41z6w3SYqE7UlEES5WQw',
  },
];

export function isNewYearThemeActive(date = new Date()) {
  const start = new Date(2026, 11, 31);
  const end = new Date(2027, 0, 8);
  return date >= start && date < end;
}

export function isNewYearChallengeActive(date = new Date()) {
  const start = new Date(2027, 0, 1);
  const end = new Date(2027, 0, 8);
  return date >= start && date < end;
}

export function isIn2027(date = new Date()) {
  return date.getFullYear() === 2027;
}

export function getNewYearLocation(date = new Date()) {
  const day = date.getFullYear() === 2027 && date.getMonth() === 0
    ? date.getDate() - 1
    : 0;
  return NEW_YEAR_LOCATIONS[((day % NEW_YEAR_LOCATIONS.length) + NEW_YEAR_LOCATIONS.length) % NEW_YEAR_LOCATIONS.length];
}
