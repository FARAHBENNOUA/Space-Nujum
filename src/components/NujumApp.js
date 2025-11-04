import { useState, useEffect } from 'react';
import IBMiSection from './IBMiSection';
import { fetchHijriCalendar, fetchQuranVerse } from '../services/api';
import { fetchIBMiCalendar, getRPGCode } from '../services/ibmi-service';

// Patrons arabes géométriques pour arrière-plan
const arabicPatterns = {
  geometric: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 800 800'%3E%3Cg fill='none' stroke='%23444' stroke-width='1'%3E%3Cpath d='M769 229L1037 260.9M927 880L731 737 520 660 309 538 40 599 295 764 126.5 879.5 40 599-197 493 102 382-31 229 126.5 79.5-69-63'/%3E%3Cpath d='M-31 229L237 261 390 382 603 493 308.5 537.5 101.5 381.5M370 905L295 764'/%3E%3Cpath d='M520 660L578 842 731 737 840 599 603 493 520 660 295 764 309 538 390 382 539 269 769 229 577.5 41.5 370 105 295 -36 126.5 79.5 237 261 102 382 40 599 -69 737 127 880'/%3E%3Cpath d='M520-140L578.5 42.5 731-63M603 493L539 269 237 261 370 105M902 382L539 269M390 382L102 382'/%3E%3Cpath d='M-222 42L126.5 79.5 370 105 539 269 577.5 41.5 927 80 769 229 902 382 603 493 731 737M295-36L577.5 41.5M578 842L295 764M40-201L127 80M102 382L-261 269'/%3E%3C/g%3E%3Cg fill='%23555'%3E%3Ccircle cx='769' cy='229' r='5'/%3E%3Ccircle cx='539' cy='269' r='5'/%3E%3Ccircle cx='603' cy='493' r='5'/%3E%3Ccircle cx='731' cy='737' r='5'/%3E%3Ccircle cx='520' cy='660' r='5'/%3E%3Ccircle cx='309' cy='538' r='5'/%3E%3Ccircle cx='295' cy='764' r='5'/%3E%3Ccircle cx='40' cy='599' r='5'/%3E%3Ccircle cx='102' cy='382' r='5'/%3E%3Ccircle cx='127' cy='80' r='5'/%3E%3Ccircle cx='370' cy='105' r='5'/%3E%3Ccircle cx='578' cy='42' r='5'/%3E%3Ccircle cx='237' cy='261' r='5'/%3E%3Ccircle cx='390' cy='382' r='5'/%3E%3C/g%3E%3C/svg%3E",
  arabesque: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 800 800'%3E%3Cpath fill='%23444' d='M408.1,206.89C425.55,182.23,375.92,49.55,366,38,328,38,343.16,125.22,348.5,168.5s-15,41-15,41-25-14.5-31.5-19.5-71.5-72-110.5-67.5S116,271,121.5,296,191,270,191,270l26.5-3.5s.5,37.5-5.5,48S139.5,386.5,143,408s61.5-18,61.5-18l13-6s6,75.5,22.5,79.5,32-71,32-71l6-22.5s25,9.5,30.5,7.5c0,0,10,78.5,43,79s34-76.5,34-76.5l-.5-19.5s28.5,5.5,30,1c0,0,28.5,78.5,64,74S470,353,470,353l6-21s23,4.5,29.5-2,20.5-45.5,15-60.5-51,37-51,37l-10.5,6s5-32,3-36.5-20.5-25.5-27-24-8,30.5-8,30.5l.5,16.5S413,218,408.1,206.89Z'/%3E%3C/svg%3E"
};

export default function NujumApp() {
  const [activeView, setActiveView] = useState('home');
  const [stellariumLoaded, setStellariumLoaded] = useState(false);
  const [hijriDate, setHijriDate] = useState(null);
  const [astronomers, setAstronomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ibmiCalendar, setIbmiCalendar] = useState(null);
  const [ibmiData, setIbmiData] = useState(null);
  const [quranVerse, setQuranVerse] = useState(null);
  
  // Initialisation de Stellarium (simulé)
  useEffect(() => {
    const initStellarium = () => {
      // Simulation de chargement de Stellarium
      setTimeout(() => {
        setStellariumLoaded(true);
      }, 2000);
    };
    
    initStellarium();
  }, []);
  
  // Chargement des données depuis les API externes
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Récupérer le calendrier hégirien depuis l'API Aladhan
        const hijriData = await fetchHijriCalendar();
        setHijriDate(hijriData);
        
        // Récupérer un verset du Coran
        const verseData = await fetchQuranVerse(1, 1); // Sourate 1, Verset 1
        setQuranVerse(verseData);
        
        // Récupérer le calendrier hégirien depuis IBM i
        const calendarData = await fetchIBMiCalendar();
        setIbmiCalendar(calendarData);
        
        // Récupérer les informations système IBM i
        setIbmiData({
          ibmiVersion: 'IBM i 7.5',
          hostName: 'NUJUM-SYS',
          jobName: 'QZDASOINIT',
          userId: 'NUJUMAPP',
          db2Connection: 'Active',
          apiStatus: 'Running'
        });
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        // Données de secours
        setHijriDate({
          day: "15",
          month: {
            ar: "ذو القعدة",
            en: "Dhu al-Qa'dah"
          },
          year: "1446"
        });
      } finally {
        setLoading(false);
      }
    };
    
    // Liste des astronomes avec des URLs d'images plus fiables
    setAstronomers([
      {
        name: "Ibn al-Haytham",
        arabicName: "ابن الهيثم",
        years: "965-1040",
        contribution: "Premier modèle correct de la vision et traité d'optique",
        discovery: "Théorie de la vision, chambre noire (camera obscura)",
        image: "https://images.unsplash.com/photo-1581822261290-991b38693823?q=80&w=600"
      },
      {
        name: "Al-Biruni",
        arabicName: "البيروني",
        years: "973-1048",
        contribution: "Calcul précis du rayon terrestre",
        discovery: "Méthodes de mesure de la circonférence terrestre",
        image: "https://images.unsplash.com/photo-1532522750741-628fde798c73?q=80&w=600"
      },
      {
        name: "Al-Battani",
        arabicName: "البتاني",
        years: "858-929",
        contribution: "Calculs précis de l'année solaire",
        discovery: "Précession des équinoxes, tables astronomiques",
        image: "https://images.unsplash.com/photo-1597853861648-e911f9ce4246?q=80&w=600"
      }
    ]);
    
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white relative overflow-hidden">
      {/* Motifs arabes en arrière-plan */}
      <div className="absolute inset-0 opacity-10 z-0" 
           style={{ backgroundImage: `url(${arabicPatterns.geometric})`, backgroundSize: '400px' }}>
      </div>
      
      <div className="relative z-10 pt-20">
        <header className="pb-6 text-center">
          <h1 className="text-4xl font-bold text-amber-400 mb-2 font-arabic">نُجُوم</h1>
          <h2 className="text-2xl text-blue-300">L'Astronomie Arabe avec IBM i</h2>
        </header>
        
        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <nav className="bg-slate-800/80 backdrop-blur-sm border border-amber-500/20 rounded-lg overflow-hidden">
            <ul className="flex">
              <li>
                <button 
                  onClick={() => setActiveView('home')}
                  className={`px-4 py-2 ${activeView === 'home' ? 'bg-amber-700/60 text-white' : 'text-amber-300 hover:bg-slate-700/80'}`}
                >
                  Accueil
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveView('starmap')}
                  className={`px-4 py-2 ${activeView === 'starmap' ? 'bg-amber-700/60 text-white' : 'text-amber-300 hover:bg-slate-700/80'}`}
                >
                  Carte Stellaire
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveView('calendar')}
                  className={`px-4 py-2 ${activeView === 'calendar' ? 'bg-amber-700/60 text-white' : 'text-amber-300 hover:bg-slate-700/80'}`}
                >
                  Calendrier
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveView('astronomers')}
                  className={`px-4 py-2 ${activeView === 'astronomers' ? 'bg-amber-700/60 text-white' : 'text-amber-300 hover:bg-slate-700/80'}`}
                >
                  Astronomes
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveView('ibmi')}
                  className={`px-4 py-2 ${activeView === 'ibmi' ? 'bg-green-700/60 text-white' : 'text-green-300 hover:bg-slate-700/80'}`}
                >
                  IBM i
                </button>
              </li>
            </ul>
          </nav>
        </div>
        
        {/* Contenu principal */}
        <main className="container mx-auto px-4 pb-12">
          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <div className="animate-pulse text-xl">Chargement des données...</div>
            </div>
          )}
          
          {/* Page d'accueil */}
          {!loading && activeView === 'home' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/60 backdrop-blur-md rounded-lg overflow-hidden shadow-lg border border-amber-500/20">
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-amber-400 mb-4">Bienvenue sur Nujum</h2>
                  <p className="mb-4 text-slate-300">
                    Créée par <span className="font-semibold text-amber-300">Farah Bennoua</span>, cette application vous fait découvrir l'héritage de l'astronomie arabe, berceau de nombreuses découvertes
                    qui ont façonné notre compréhension du cosmos.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-amber-500/30">
                      <h3 className="text-xl font-semibold text-amber-300 mb-2">Carte Stellaire</h3>
                      <p className="text-slate-300 mb-3">Explorez le ciel nocturne avec les noms arabes originaux des étoiles.</p>
                      <button 
                        onClick={() => setActiveView('starmap')}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-sm"
                      >
                        Explorer
                      </button>
                    </div>
                    
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-amber-500/30">
                      <h3 className="text-xl font-semibold text-amber-300 mb-2">Calendrier Hégirien</h3>
                      <p className="text-slate-300 mb-3">Convertissez les dates entre les calendriers grégorien et hégirien.</p>
                      <button 
                        onClick={() => setActiveView('calendar')}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-sm"
                      >
                        Convertir
                      </button>
                    </div>
                    
                    <div className="bg-slate-700/50 rounded-lg p-4 border border-amber-500/30">
                      <h3 className="text-xl font-semibold text-amber-300 mb-2">Grands Astronomes</h3>
                      <p className="text-slate-300 mb-3">Découvrez les savants qui ont révolutionné l'astronomie.</p>
                      <button 
                        onClick={() => setActiveView('astronomers')}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-sm"
                      >
                        Découvrir
                      </button>
                    </div>
                  </div>
                  
                  {quranVerse && (
                    <div className="mt-6 p-4 bg-amber-900/30 rounded-lg border border-amber-500/30">
                      <h3 className="text-xl font-semibold text-amber-400 mb-2">Verset du Coran</h3>
                      <div className="text-center">
                        <p className="font-arabic text-xl mb-2">{quranVerse.text}</p>
                        <p className="text-sm text-amber-300">
                          {quranVerse.surah.englishName} ({quranVerse.surah.name}) - Verset {quranVerse.numberInSurah}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-6 p-4 bg-green-900/30 rounded-lg border border-green-500/30">
                    <h3 className="text-xl font-semibold text-green-400 mb-2">Powered by IBM i</h3>
                    <p className="text-slate-300">
                      Cette application utilise une API REST développée sur IBM i en RPG free-form pour
                      accéder à des données astronomiques historiques stockées dans DB2.
                    </p>
                    <button 
                      onClick={() => setActiveView('ibmi')}
                      className="mt-3 px-3 py-1 bg-green-700 hover:bg-green-800 text-white rounded-md text-sm"
                    >
                      En savoir plus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Carte stellaire */}
          {activeView === 'starmap' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/60 backdrop-blur-md rounded-lg overflow-hidden shadow-lg border border-amber-500/20">
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-amber-400 mb-4">Carte Stellaire Arabe</h2>
                  <p className="mb-4 text-slate-300">
                    Cette carte interactive montre le ciel avec les noms d'étoiles utilisés par
                    les astronomes arabes. Beaucoup de ces noms sont encore utilisés aujourd'hui.
                  </p>
                  
                  <div 
                    id="starmap" 
                    className="w-full h-[500px] rounded-lg border border-amber-500/30 bg-black/50"
                  >
                    <div className="flex items-center justify-center h-full bg-slate-900/90 rounded-lg">
                      <div className="text-center p-4">
                        <img 
                          src="https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                          alt="Carte stellaire" 
                          className="w-full h-64 object-cover rounded-lg mb-4"
                          onError={(e) => {
                            e.target.onerror = null; 
                            e.target.src = "https://images.unsplash.com/photo-1520034475321-cbe63696469a";
                          }}
                        />
                        <p className="text-amber-300 font-semibold mb-2">Carte Stellaire Arabe</p>
                        <p className="text-sm text-gray-300 max-w-md">
                          Les astronomes arabes ont nommé de nombreuses étoiles que nous connaissons aujourd'hui, comme Aldébaran, Bételgeuse et Rigel.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-700/50 rounded p-2 text-center">
                      <div className="text-xs text-slate-400">Nom arabe</div>
                      <div className="text-amber-300">الدبران</div>
                      <div className="text-xs text-white">Aldebaran</div>
                    </div>
                    
                    <div className="bg-slate-700/50 rounded p-2 text-center">
                      <div className="text-xs text-slate-400">Nom arabe</div>
                      <div className="text-amber-300">الشعرى</div>
                      <div className="text-xs text-white">Sirius</div>
                    </div>
                    
                    <div className="bg-slate-700/50 rounded p-2 text-center">
                      <div className="text-xs text-slate-400">Nom arabe</div>
                      <div className="text-amber-300">النسر الواقع</div>
                      <div className="text-xs text-white">Vega</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Calendrier */}
          {activeView === 'calendar' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/60 backdrop-blur-md rounded-lg overflow-hidden shadow-lg border border-amber-500/20">
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-amber-400 mb-4">Calendrier Hégirien</h2>
                  <p className="mb-6 text-slate-300">
                    Le calendrier islamique ou hégirien est basé sur des cycles lunaires.
                    Il commence à partir de l'hégire, la migration du prophète Mohammed
                    de La Mecque à Médine en 622 CE.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-slate-700/40 rounded-lg p-4 border border-amber-500/30">
                      <h3 className="text-center text-amber-300 mb-3">Calendrier Aladhan API</h3>
                      {hijriDate ? (
                        <div className="text-center">
                          <div className="text-3xl font-bold text-white">
                            {hijriDate.day} {hijriDate.month.ar} {hijriDate.year}
                          </div>
                          <div className="mt-2 text-slate-300">
                            {hijriDate.day} {hijriDate.month.en} {hijriDate.year}
                          </div>
                          <div className="mt-4 text-sm text-slate-400">
                            {new Date().toLocaleDateString()}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="animate-pulse text-amber-300">Chargement du calendrier...</div>
                        </div>
                      )}
                    </div>
                    
                    <div className="bg-slate-700/40 rounded-lg p-4 border border-green-500/30">
                      <h3 className="text-center text-green-300 mb-3">Calendrier IBM i</h3>
                      {ibmiCalendar ? (
                        <div className="text-center">
                          <div className="text-3xl font-bold text-white">
                            {ibmiCalendar.hijri.day} / {ibmiCalendar.hijri.month} / {ibmiCalendar.hijri.year}
                          </div>
                          <div className="mt-2 text-slate-300">
                            Calendrier Hégirien (IBM i)
                          </div>
                          <div className="mt-4 text-sm text-slate-400">
                            {ibmiCalendar.gregorian}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="animate-pulse text-green-300">Connexion à IBM i...</div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-8 p-4 bg-slate-700/30 rounded-lg">
                    <h3 className="text-xl font-semibold text-amber-300 mb-3">À propos du calendrier hégirien</h3>
                    <p className="text-slate-300">
                      Le calendrier hégirien est un calendrier lunaire composé de 12 mois lunaires dans une année.
                      Chaque mois commence avec l'observation visuelle du croissant lunaire. Cette méthode de calcul du
                      temps a été perfectionnée par les astronomes arabes, qui ont développé des tables précises pour
                      prédire l'apparition de la nouvelle lune.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Astronomes */}
          {activeView === 'astronomers' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/60 backdrop-blur-md rounded-lg overflow-hidden shadow-lg border border-amber-500/20">
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-amber-400 mb-4">Grands Astronomes Arabes</h2>
                  <p className="mb-6 text-slate-300">
                    Durant l'âge d'or islamique (VIIIe-XIVe siècles), les astronomes arabes ont fait
                    progresser considérablement notre compréhension du cosmos, inventant de nouveaux
                    instruments et développant des théories révolutionnaires.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {astronomers.map((astronomer, index) => (
                      <div key={index} className="bg-slate-700/40 rounded-lg overflow-hidden border border-amber-500/30">
                        <div className="h-40 overflow-hidden">
                          <img 
                            src={astronomer.image} 
                            alt={astronomer.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null; 
                              e.target.src = "https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?q=80&w=600";
                            }}
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="text-xl font-semibold text-amber-300">{astronomer.name}</h3>
                          <p className="text-amber-200/80">{astronomer.arabicName}</p>
                          <p className="text-sm text-slate-400 mb-2">{astronomer.years}</p>
                          <p className="text-slate-300 text-sm">{astronomer.contribution}</p>
                          <p className="mt-2 text-green-300 text-sm">
                            <span className="font-semibold">Découverte: </span>
                            {astronomer.discovery}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* IBM i */}
          {activeView === 'ibmi' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/60 backdrop-blur-md rounded-lg overflow-hidden shadow-lg border border-green-500/20">
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-green-400 mb-4">Intégration IBM i</h2>
                  <IBMiSection rpgCode={getRPGCode('calendar')} ibmiData={ibmiData} type="nujum" />
                  
                  <div className="mt-6 p-4 bg-slate-700/30 rounded-lg">
                    <h3 className="text-xl font-semibold text-amber-300 mb-3">Pourquoi IBM i pour l'astronomie arabe?</h3>
                    <p className="text-slate-300 mb-3">
                      IBM i est une plateforme d'entreprise robuste et fiable, idéale pour stocker
                      et traiter des données historiques importantes. La combinaison de la fiabilité d'IBM i
                      avec les connaissances astronomiques arabes offre une synergie unique.
                    </p>
                    <p className="text-slate-300">
                      Notre application démontre comment la technologie moderne peut
                      préserver et valoriser l'héritage scientifique arabe, tout en offrant une
                      expérience utilisateur interactive et éducative.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        
        <footer className="p-4 text-center text-slate-500 text-sm">
          <p>© 2025 - Développée par Farah Bennoua</p>
        </footer>
      </div>
    </div>
  );
}