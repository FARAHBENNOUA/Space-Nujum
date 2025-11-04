import React from 'react';

function IBMiSection({ rpgCode, ibmiData, type }) {
  return (
    <div className={`p-4 rounded-lg ${type === 'space' ? 'bg-blue-900/20 border-blue-800/50' : 'bg-amber-900/20 border-amber-800/50'} border`}>
      <h3 className={`text-xl font-semibold mb-4 ${type === 'space' ? 'text-blue-400' : 'text-amber-400'}`}>
        Intégration IBM i
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
        <div>
          <h4 className={`font-medium mb-2 ${type === 'space' ? 'text-blue-300' : 'text-amber-300'}`}>Informations Système</h4>
          <div className="bg-gray-800/50 p-3 rounded-lg space-y-2">
            {ibmiData ? (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-400">Version:</span>
                  <span>{ibmiData.ibmiVersion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Hôte:</span>
                  <span>{ibmiData.hostName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Job:</span>
                  <span>{ibmiData.jobName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Utilisateur:</span>
                  <span>{ibmiData.userId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Statut:</span>
                  <div className="flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                    <span>Connecté</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="animate-pulse">Connexion à IBM i...</div>
              </div>
            )}
          </div>
        </div>
        
        <div>
          <h4 className={`font-medium mb-2 ${type === 'space' ? 'text-blue-300' : 'text-amber-300'}`}>Code RPG</h4>
          <div className="bg-gray-900 p-3 rounded-lg overflow-auto h-40 text-xs font-mono">
            <pre className={`${type === 'space' ? 'text-blue-300' : 'text-amber-300'}`}>
              {rpgCode}
            </pre>
          </div>
        </div>
      </div>
      
      <div className="bg-gray-800/50 p-3 rounded-lg">
        <h4 className={`font-medium mb-2 ${type === 'space' ? 'text-blue-300' : 'text-amber-300'}`}>Architecture</h4>
        <div className="flex justify-center items-center py-2">
          <div className="flex flex-col items-center space-y-2 w-full max-w-xs">
            <div className="bg-gray-700 text-center py-2 px-4 rounded w-full">Frontend React</div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            <div className="bg-gray-700 text-center py-2 px-4 rounded w-full">API REST</div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            <div className={`${type === 'space' ? 'bg-blue-900/70' : 'bg-amber-900/70'} text-center py-2 px-4 rounded w-full`}>
              IBM i + DB2
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IBMiSection;
