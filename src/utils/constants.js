// Constantes partagées

export const API_URLS = {
  ISS_LOCATION: 'https://api.wheretheiss.at/v1/satellites/25544',
  PEOPLE_IN_SPACE: 'http://api.open-notify.org/astros.json',
  NASA_APOD: 'https://api.nasa.gov/planetary/apod',
  ALADHAN: 'https://api.aladhan.com/v1/gToH',
  QURAN_API: 'https://api.alquran.cloud/v1/ayah'
};

export const IBM_I_CONFIG = {
  VERSION: 'IBM i 7.5',
  TIMEOUT: 10000, // ms
  RETRY_ATTEMPTS: 3
};

export const APP_THEMES = {
  SPACE: {
    primary: 'blue',
    secondary: 'purple',
    accent: 'green'
  },
  NUJUM: {
    primary: 'amber',
    secondary: 'orange',
    accent: 'green'
  }
};
