// Fonctions pour les appels d'API externes

export const fetchNasaData = async () => {
  try {
    // Appel réel à l'API NASA
    const response = await fetch(
      'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY'
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur lors de la récupération des données APOD:', error);
    // Données de secours en cas d'erreur
    return {
      title: "Nébuleuse de l'Aigle",
      explanation: "La nébuleuse de l'Aigle, située dans la constellation du Serpent, est une région de formation d'étoiles. Cette image spectaculaire montre les 'piliers de la création', colonnes de gaz et de poussière où naissent de nouvelles étoiles.",
      date: "2025-07-15",
      url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564",
      media_type: "image"
    };
  }
};

export const fetchIssData = async () => {
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des données ISS:', error);
    // Données de secours en cas d'erreur
    return {
      latitude: 45.123,
      longitude: -75.456,
      altitude: 408.12,
      velocity: 27600.34,
      visibility: "visible",
      timestamp: Date.now() / 1000
    };
  }
};

export const fetchPeopleInSpace = async () => {
  try {
    const response = await fetch('http://api.open-notify.org/astros.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des personnes dans l\'espace:', error);
    // Données de secours en cas d'erreur
    return {
      people: [
        { name: "John Doe", craft: "ISS" },
        { name: "Jane Smith", craft: "ISS" },
        { name: "Bob Johnson", craft: "ISS" }
      ]
    };
  }
};

// API du monde arabe - Calendrier islamique
export const fetchHijriCalendar = async () => {
  try {
    const today = new Date();
    const day = today.getDate().toString().padStart(2, '0');
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const year = today.getFullYear();
    
    const response = await fetch(
      `https://api.aladhan.com/v1/gToH/${day}-${month}-${year}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.data.hijri;
  } catch (error) {
    console.error("Erreur lors du chargement du calendrier islamique:", error);
    // Données de secours
    return {
      day: "15",
      month: {
        ar: "ذو القعدة",
        en: "Dhu al-Qa'dah"
      },
      year: "1446"
    };
  }
};

// API du monde arabe - Coran
export const fetchQuranVerse = async (surah = 1, ayah = 1) => {
  try {
    const response = await fetch(
      `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/ar.alafasy`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Erreur lors du chargement du verset:", error);
    return {
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      surah: { name: "الفاتحة", englishName: "Al-Fatiha" },
      numberInSurah: 1
    };
  }
};
