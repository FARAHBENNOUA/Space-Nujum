import React, { useState } from 'react';
import SpaceMonitor from './components/SpaceMonitor';
import NujumApp from './components/NujumApp';
import Header from './components/Header';

function App() {
  const [activeApp, setActiveApp] = useState('space'); // 'space' ou 'nujum'
  
  return (
    <div className="min-h-screen bg-gray-900">
      <Header activeApp={activeApp} setActiveApp={setActiveApp} />
      
      <div className="transition-opacity duration-500">
        {activeApp === 'space' ? (
          <div className={`transition-opacity duration-500 opacity-100`}>
            <SpaceMonitor />
          </div>
        ) : (
          <div className={`transition-opacity duration-500 opacity-100`}>
            <NujumApp />
          </div>
        )}
      </div>
      
      {/* Quick Access Panel */}
      <div className="fixed bottom-4 right-4 bg-gray-800 rounded-lg shadow-lg p-2 z-50">
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => { setActiveApp('space'); }}
            className={`p-2 ${activeApp === 'space' ? 'bg-blue-600' : 'bg-blue-900/50 hover:bg-blue-800'} rounded-md transition-colors`}
            title="Space Monitor"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
          <button 
            onClick={() => { setActiveApp('nujum'); }}
            className={`p-2 ${activeApp === 'nujum' ? 'bg-amber-600' : 'bg-amber-900/50 hover:bg-amber-800'} rounded-md transition-colors`}
            title="Nujum"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
