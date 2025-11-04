import React from 'react';

function Header({ activeApp, setActiveApp }) {
  return (
    <header className="bg-black border-b border-gray-800 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <svg className="h-8 w-8 mr-2 text-blue-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <h1 className="text-xl font-bold">Space Explorer IBM i</h1>
              <p className="text-xs text-gray-400">Développé Par Farah Bennoua</p>
            </div>
          </div>
          
          <nav>
            <ul className="flex space-x-1">
              <li>
                <button 
                  onClick={() => setActiveApp('space')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeApp === 'space' 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  Space Monitor
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveApp('nujum')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeApp === 'nujum' 
                      ? 'bg-amber-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  Nujum
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
