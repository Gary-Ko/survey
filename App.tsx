import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PageConfig from './components/PageConfig';

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('page-config');

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        activeView={currentView}
        onNavigate={setCurrentView}
      />

      {/* Main Content Wrapper */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <Header 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)} 
          activeView={currentView}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F5F7FA]">
          <div className="mx-auto max-w-7xl h-full">
            {currentView === 'page-config' && <PageConfig />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;