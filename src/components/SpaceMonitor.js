import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import IBMiSection from './IBMiSection';
import { fetchNasaData, fetchIssData, fetchPeopleInSpace } from '../services/api';
import { fetchIBMiData } from '../services/ibmi-service';
import { getAllCosmosImages } from '../services/image-service';

// CSS pour les transitions d'images
const styles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 0.5; }
  }
  
  .cosmos-bg-transition {
    animation: fadeIn 2s ease-in-out;
  }
  
  .transition-opacity {
    transition: opacity 2s ease-in-out;
  }
`;

// Code RPG pour IBM i
const rpgCode = `**FREE
// API REST pour données astronomiques
ctl-opt dftactgrp(*no) actgrp('ASTROAPI');

dcl-pr writeResponse extproc('writeResponse');
  response varchar(5000) const;
end-pr;

dcl-pr getEnvironmentVariable pointer extproc('getenv');
  envName pointer value options(*string);
end-pr;

dcl-c LF x'25';
dcl-s queryString varchar(1000);
dcl-s requestMethod varchar(10);
dcl-s requestURI varchar(1000);
dcl-s pathInfo varchar(1000);

// Point d'entrée principal
dcl-proc main;
  requestMethod = %str(getEnvironmentVariable('REQUEST_METHOD'):100);
  requestURI = %str(getEnvironmentVariable('REQUEST_URI'):1000);
  pathInfo = %str(getEnvironmentVariable('PATH_INFO'):1000);
  
  if requestMethod = 'GET';
    if %scan('/api/stars': pathInfo) > 0;
      getStarsData();
    endif;
  endif;
  
  return;
end-proc;`;

export default function SpaceMonitor() {
  const [viewMode, setViewMode] = useState('home');
  const [apodData, setApodData] = useState(null);
  const [issData, setIssData] = useState(null);
  const [peopleInSpace, setPeopleInSpace] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cosmosImages, setCosmosImages] = useState([]);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [ibmiData, setIbmiData] = useState(null);
  
  
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const starsRef = useRef(null);
  const blackHoleRef = useRef(null);
  const planetsRef = useRef(null);
  
  // Récupération des données IBM iZ
  useEffect(() => {
    const loadIBMiData = async () => {
      try {
        const data = await fetchIBMiData();
        setIbmiData(data);
      } catch (err) {
        console.error("Erreur lors de la récupération des données IBM i:", err);
      }
    };
    
    loadIBMiData();
  }, []);
  
  // Initialisation de la scène 3D
  useEffect(() => {
    if (!mountRef.current) return;
    
    // Initialisation de la scène
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    cameraRef.current = camera;
    
    
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // Création des étoiles
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
    
    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    starsRef.current = stars;
    
    // Création du trou noir
    const blackHoleGeometry = new THREE.TorusGeometry(1, 0.2, 16, 100);
    const blackHoleMaterial = new THREE.MeshBasicMaterial({ color: 0x0088ff });
    const blackHole = new THREE.Mesh(blackHoleGeometry, blackHoleMaterial);
    blackHole.rotation.x = Math.PI / 2;
    scene.add(blackHole);
    blackHoleRef.current = blackHole;
    
    // Création des planètes
    const planets = new THREE.Group();
    
    // Soleil (petit point au centre)
    const sunGeometry = new THREE.SphereGeometry(0.1, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    planets.add(sun);
    
    // Planètes
    const planetColors = [0xff9999, 0x99ff99, 0x9999ff, 0xffff99, 0xff99ff];
    const planetDistances = [2, 3, 4, 5, 6];
    
    for (let i = 0; i < 5; i++) {
      const planetGeometry = new THREE.SphereGeometry(0.05 + Math.random() * 0.1, 32, 32);
      const planetMaterial = new THREE.MeshBasicMaterial({ color: planetColors[i] });
      const planet = new THREE.Mesh(planetGeometry, planetMaterial);
      
      // Position initiale
      const angle = Math.random() * Math.PI * 2;
      planet.position.x = Math.cos(angle) * planetDistances[i];
      planet.position.z = Math.sin(angle) * planetDistances[i];
      
      // Stockage de l'angle pour l'animation
      planet.userData = { 
        angle, 
        distance: planetDistances[i],
        speed: 0.001 + Math.random() * 0.005
      };
      
      planets.add(planet);
    }
    
    scene.add(planets);
    planetsRef.current = planets;
    
    // Fonction d'animation
    const animate = () => {
      requestAnimationFrame(animate);
      
      // Animation des étoiles
      if (starsRef.current) {
        starsRef.current.rotation.y += 0.0001;
      }
      
      // Animation du trou noir
      if (blackHoleRef.current) {
        blackHoleRef.current.rotation.z += 0.001;
      }
      
      // Animation des planètes
      if (planetsRef.current) {
        planetsRef.current.children.forEach(planet => {
          if (planet !== planetsRef.current.children[0]) { // Skip the sun
            const userData = planet.userData;
            userData.angle += userData.speed;
            planet.position.x = Math.cos(userData.angle) * userData.distance;
            planet.position.z = Math.sin(userData.angle) * userData.distance;
          }
        });
      }
      
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Gestion du redimensionnement
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Récupération des données spatiales
  useEffect(() => {
    setLoading(true);
    
    const fetchAllData = async () => {
      try {
        // Récupérer les données APOD de la NASA
        const apodResult = await fetchNasaData();
        setApodData(apodResult);
        
        // Récupérer les données de l'ISS
        const issResult = await fetchIssData();
        setIssData(issResult);
        
        // Récupérer les données des personnes dans l'espace
        const peopleResult = await fetchPeopleInSpace();
        setPeopleInSpace(peopleResult.people || []);
        
        // Récupérer les images cosmiques
        const images = getAllCosmosImages();
        setCosmosImages(images);
        
        // Changer l'image de fond toutes les 15 secondes
        const interval = setInterval(() => {
          setCurrentBgIndex(prevIndex => (prevIndex + 1) % images.length);
        }, 15000);
        
        setLoading(false);
        
        return () => clearInterval(interval);
      } catch (err) {
        console.error("Erreur lors de la récupération des données:", err);
        setError("Une erreur est survenue lors du chargement des données");
        setLoading(false);
      }
    };
    
    fetchAllData();
    
    // Mise à jour périodique des données de l'ISS
    const issInterval = setInterval(async () => {
      try {
        const issResult = await fetchIssData();
        setIssData(issResult);
      } catch (err) {
        console.error("Erreur lors de la mise à jour des données ISS:", err);
      }
    }, 10000);
    
    return () => clearInterval(issInterval);
  }, []);

  // Format coordinates and timestamps
  const formatCoordinate = (coord) => {
    return coord ? coord.toFixed(2) : 'Chargement...';
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Chargement...';
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString();
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Style for image transitions */}
      <style>{styles}</style>
      
      {/* 3D Background */}
      <div 
        ref={mountRef} 
        className="absolute top-0 left-0 w-full h-full z-0"
      />
      
      {/* Unsplash Cosmos Images Background */}
      {cosmosImages.length > 0 && (
        <div className="absolute top-0 left-0 w-full h-full z-0">
          {cosmosImages.map((imgUrl, index) => (
            <div 
              key={index}
              className="absolute inset-0 w-full h-full transition-opacity"
              style={{
                backgroundImage: `url(${imgUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: index === currentBgIndex ? 0.5 : 0,
                zIndex: index === currentBgIndex ? 1 : 0
              }}
            />
          ))}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 min-h-screen text-white p-4 pt-20">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-400 drop-shadow-lg">
          Moniteur Spatial <span className="text-green-400">IBM i</span>
        </h1>
        
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <button 
            onClick={() => setViewMode('home')} 
            className={`px-6 py-2 rounded-l-lg transition-all duration-300 ${viewMode === 'home' ? 'bg-blue-600 shadow-lg shadow-blue-500/50' : 'bg-gray-800/70 hover:bg-gray-700/80'}`}>
            Accueil
          </button>
          <button 
            onClick={() => setViewMode('apod')} 
            className={`px-6 py-2 transition-all duration-300 ${viewMode === 'apod' ? 'bg-blue-600 shadow-lg shadow-blue-500/50' : 'bg-gray-800/70 hover:bg-gray-700/80'}`}>
            Image du Jour
          </button>
          <button 
            onClick={() => setViewMode('iss')} 
            className={`px-6 py-2 transition-all duration-300 ${viewMode === 'iss' ? 'bg-blue-600 shadow-lg shadow-blue-500/50' : 'bg-gray-800/70 hover:bg-gray-700/80'}`}>
            ISS Tracker
          </button>
          <button 
            onClick={() => setViewMode('people')} 
            className={`px-6 py-2 transition-all duration-300 ${viewMode === 'people' ? 'bg-blue-600 shadow-lg shadow-blue-500/50' : 'bg-gray-800/70 hover:bg-gray-700/80'}`}>
            Astronautes
          </button>
          <button 
            onClick={() => setViewMode('ibmi')} 
            className={`px-6 py-2 rounded-r-lg transition-all duration-300 ${viewMode === 'ibmi' ? 'bg-green-600 shadow-lg shadow-green-500/50' : 'bg-gray-800/70 hover:bg-gray-700/80'}`}>
            IBM i Data
          </button>
        </div>

        {/* Loading & Error States */}
        {loading && viewMode !== 'ibmi' && (
          <div className="text-center">
            <div className="animate-pulse text-xl">Chargement des données spatiales...</div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-800/80 text-white p-4 rounded mb-4">
            Erreur: {error}
          </div>
        )}

        {/* Home View */}
        {viewMode === 'home' && !loading && (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="backdrop-blur-md bg-black/30 p-6 rounded-lg border border-blue-500/30">
                <h2 className="text-2xl font-bold mb-4 text-blue-400">Bienvenue sur Space Monitor</h2>
                <p className="mb-4">
                  Cette application, développée par <span className="font-semibold text-blue-300">Farah Bennoua</span>, vous permet de surveiller différents aspects de l'espace en temps réel, 
  en utilisant des API spatiales connectées à un backend IBM i.
</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  <div 
                    className="p-3 bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded border border-blue-500/40 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setViewMode('apod')}
                  >
                    <h3 className="text-lg font-semibold text-blue-300">Image du Jour</h3>
                    <p className="text-sm text-gray-300">Image astronomique quotidienne de la NASA</p>
                  </div>
                  <div 
                    className="p-3 bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded border border-blue-500/40 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setViewMode('iss')}
                  >
                    <h3 className="text-lg font-semibold text-blue-300">ISS Tracker</h3>
                    <p className="text-sm text-gray-300">Position en temps réel de la Station Spatiale</p>
                  </div>
                  <div 
                    className="p-3 bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded border border-blue-500/40 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setViewMode('people')}
                  >
                    <h3 className="text-lg font-semibold text-blue-300">Astronautes</h3>
                    <p className="text-sm text-gray-300">Personnes actuellement dans l'espace</p>
                  </div>
                  <div 
                    className="p-3 bg-gradient-to-br from-green-900/50 to-blue-900/50 rounded border border-green-500/40 cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setViewMode('ibmi')}
                  >
                    <h3 className="text-lg font-semibold text-green-300">IBM i Data</h3>
                    <p className="text-sm text-gray-300">Données astronomiques depuis IBM i</p>
                  </div>
                </div>
              </div>
              
              <div className="backdrop-blur-md bg-black/30 p-6 rounded-lg border border-blue-500/30">
                <h2 className="text-2xl font-bold mb-4 text-blue-400">Aperçu de l'Espace</h2>
                {apodData && (
                  <div className="mb-4">
                    <img 
                      src={apodData.url} 
                      alt={apodData.title} 
                      className="w-full h-40 object-cover rounded-lg mb-2"
                    />
                    <h3 className="text-lg font-semibold">{apodData.title}</h3>
                  </div>
                )}
                
                {issData && (
                  <div className="mb-4">
                    <p className="text-sm"><span className="text-blue-300">Position ISS:</span> {formatCoordinate(issData.latitude)}°N, {formatCoordinate(issData.longitude)}°E</p>
                    <p className="text-sm"><span className="text-blue-300">Altitude:</span> {formatCoordinate(issData.altitude)} km</p>
                    <p className="text-sm"><span className="text-blue-300">Vitesse:</span> {formatCoordinate(issData.velocity)} km/h</p>
                  </div>
                )}
                
                {peopleInSpace.length > 0 && (
                  <div>
                    <p className="text-blue-300 font-semibold">{peopleInSpace.length} personnes dans l'espace:</p>
                    <ul className="list-disc list-inside text-sm">
                      {peopleInSpace.slice(0, 3).map((person, index) => (
                        <li key={index}>{person.name} ({person.craft})</li>
                      ))}
                      {peopleInSpace.length > 3 && <li>Et {peopleInSpace.length - 3} autres...</li>}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-8 backdrop-blur-md bg-black/30 p-6 rounded-lg border border-green-500/30">
              <h2 className="text-2xl font-bold mb-4 text-green-400">Architecture IBM i</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="mb-4">
                    Cette application utilise IBM i comme backend robuste pour stocker et traiter les données astronomiques. 
                    L'architecture combine des API REST modernes avec la fiabilité d'IBM i et DB2.
                  </p>
                  <div className="bg-slate-900/80 p-3 rounded-lg">
                    <p className="text-sm font-mono text-green-300">
                      <span className="text-blue-300">Frontend:</span> React, Three.js, APIs Web<br />
                      <span className="text-blue-300">Backend:</span> IBM i, RPG Free, DB2, REST APIs<br />
                      <span className="text-blue-300">Données:</span> Astronomie, ISS, NASA, Astronautes
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-center items-center">
                  <div className="bg-slate-900/80 p-4 rounded-lg w-full max-w-xs">
                    <div className="text-center mb-2 font-bold text-green-400">IBM i + Espace</div>
                    <div className="flex flex-col items-center text-xs">
                      <div className="bg-blue-900/70 text-blue-100 px-3 py-1 rounded-lg mb-2 w-full text-center">
                        React Frontend
                      </div>
                      <div className="h-6 border-l-2 border-blue-500/50"></div>
                      <div className="bg-blue-900/70 text-blue-100 px-3 py-1 rounded-lg mb-2 w-full text-center">
                        REST API
                      </div>
                      <div className="h-6 border-l-2 border-green-500/50"></div>
                      <div className="bg-green-900/70 text-green-100 px-3 py-1 rounded-lg w-full text-center">
                        IBM i + DB2
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* APOD View */}
        {viewMode === 'apod' && !loading && apodData && (
          <div className="max-w-4xl mx-auto backdrop-blur-sm bg-black/30 rounded-lg overflow-hidden shadow-2xl border border-blue-500/20">
            <img 
              src={apodData.url} 
              alt={apodData.title} 
              className="w-full h-80 object-cover"
            />
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-2">{apodData.title}</h2>
              <p className="text-sm text-gray-400 mb-4">{apodData.date}</p>
              <p className="text-gray-300">{apodData.explanation}</p>
              
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4 text-blue-400">Galerie Cosmos</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {cosmosImages.map((imgUrl, index) => (
                    <div 
                      key={index} 
                      className="rounded-lg overflow-hidden border border-blue-500/30 hover:border-blue-400 transition-colors hover:scale-105 transform duration-300"
                    >
                      <img 
                        src={imgUrl} 
                        alt={`Cosmos ${index + 1}`} 
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ISS Tracker View */}
        {viewMode === 'iss' && !loading && issData && (
          <div className="max-w-4xl mx-auto backdrop-blur-sm bg-black/30 rounded-lg overflow-hidden shadow-2xl border border-blue-500/20">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">ISS Tracker en Temps Réel</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="bg-slate-800/50 rounded-lg p-4 mb-4 border border-blue-500/30">
                    <h3 className="text-xl font-semibold mb-3 text-blue-400">Position Actuelle</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Latitude</span>
                        <div className="text-2xl font-bold text-blue-300">{formatCoordinate(issData.latitude)}°</div>
                      </div>
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Longitude</span>
                        <div className="text-2xl font-bold text-blue-300">{formatCoordinate(issData.longitude)}°</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-blue-500/30">
                    <h3 className="text-xl font-semibold mb-3 text-blue-400">Données de Vol</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Altitude</span>
                        <div className="text-2xl font-bold text-blue-300">{formatCoordinate(issData.altitude)} km</div>
                      </div>
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Vitesse</span>
                        <div className="text-2xl font-bold text-blue-300">{formatCoordinate(issData.velocity)} km/h</div>
                      </div>
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Visibilité</span>
                        <div className="text-xl font-bold text-blue-300">{issData.visibility || 'N/A'}</div>
                      </div>
                      <div className="bg-slate-900/70 p-3 rounded-lg">
                        <span className="text-gray-400 text-sm">Timestamp</span>
                        <div className="text-xl font-bold text-blue-300">{formatTimestamp(issData.timestamp)}</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-slate-800/50 rounded-lg p-4 border border-blue-500/30">
                  <h3 className="text-xl font-semibold mb-3 text-blue-400">Visualisation</h3>
                  <div className="bg-slate-900/70 rounded-lg overflow-hidden aspect-square flex items-center justify-center">
                    <div className="text-center">
                      <div className="inline-block w-12 h-12 rounded-full bg-blue-500 animate-pulse mb-4"></div>
                      <div className="text-sm text-gray-300">
                        Position de l'ISS<br />
                        {formatCoordinate(issData.latitude)}°N, {formatCoordinate(issData.longitude)}°E
                      </div>
                      <div className="mt-4 text-xs text-gray-500">
                        Les données sont mises à jour toutes les 10 secondes
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 text-sm text-gray-300">
                    <p>
                      L'ISS orbite à environ 400 km d'altitude à une vitesse de 28 000 km/h,
                      faisant le tour de la Terre toutes les 90 minutes. L'équipage vit et travaille à bord
                      pour mener des expériences scientifiques en microgravité.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* People in Space View */}
        {viewMode === 'people' && !loading && peopleInSpace.length > 0 && (
          <div className="max-w-4xl mx-auto backdrop-blur-sm bg-black/30 rounded-lg overflow-hidden shadow-2xl border border-blue-500/20">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">Personnes dans l'Espace</h2>
              <p className="mb-6 text-gray-300">
                Actuellement, il y a <span className="font-bold text-blue-400">{peopleInSpace.length} personnes</span> en mission dans l'espace.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {peopleInSpace.map((person, index) => (
                  <div key={index} className="bg-slate-800/50 p-4 rounded-lg border border-blue-500/30">
                    <div className="flex items-start">
                      <div className="bg-blue-600/50 rounded-full w-10 h-10 flex items-center justify-center mr-3">
                        <span className="text-lg font-bold">{person.name.charAt(0)}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{person.name}</h3>
                        <p className="text-sm text-blue-300">{person.craft}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 bg-slate-800/50 p-4 rounded-lg">
                <h3 className="text-xl font-semibold mb-2 text-blue-400">À propos des Missions Spatiales</h3>
                <p className="text-gray-300 text-sm">
                  Les astronautes à bord de la Station Spatiale Internationale mènent des expériences scientifiques
                  en microgravité, étudiant la biologie, la physique, l'astronomie et bien d'autres domaines.
                  Leurs missions durent généralement entre 6 mois et un an.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* IBM i Data View */}
        {viewMode === 'ibmi' && (
          <div className="max-w-4xl mx-auto backdrop-blur-sm bg-black/30 rounded-lg overflow-hidden shadow-2xl border border-green-500/20">
            <h2 className="text-2xl font-bold p-4 bg-gradient-to-r from-blue-800/80 to-green-800/80">
              Données Astronomiques IBM i
            </h2>
            <div className="p-4">
              <IBMiSection rpgCode={rpgCode} ibmiData={ibmiData} type="space" />
              
              <div className="mt-6">
                {ibmiData && ibmiData.stars ? (
                  <div>
                    <h3 className="text-xl font-semibold mb-4 text-green-400">Étoiles avec leurs noms arabes</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ibmiData.stars.map((star, index) => (
                        <div key={index} className="backdrop-blur-md bg-green-900/20 p-4 rounded-lg border border-green-500/30">
                          <h4 className="text-lg font-bold text-white">{star.name}</h4>
                          <p className="text-green-300 font-semibold">{star.arabicName}</p>
                          <div className="mt-2 flex justify-between">
                            <span className="text-sm text-gray-300">Magnitude: {star.magnitude}</span>
                            <span className="text-sm text-gray-300">{star.constellation}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="animate-pulse text-xl">Chargement des données stellaires...</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    <footer className="p-4 text-center text-slate-500 text-sm mt-8">
    <p>© 2025 - Développée par Farah Bennoua</p>
</footer>
    </div>
  );
}