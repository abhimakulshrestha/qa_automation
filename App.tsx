import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { IngestionPage } from './pages/IngestionPage';
import { TestGenerationPage } from './pages/TestGenerationPage';
import { ScriptGenerationPage } from './pages/ScriptGenerationPage';
import { Page } from './types';

const MainContent: React.FC = () => {
  const { currentPage } = useApp();

  return (
    <main className="flex-1 overflow-auto bg-gray-50 p-8">
      {currentPage === Page.INGESTION && <IngestionPage />}
      {currentPage === Page.TEST_GENERATION && <TestGenerationPage />}
      {currentPage === Page.SCRIPT_GENERATION && <ScriptGenerationPage />}
    </main>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <MainContent />
      </div>
    </AppProvider>
  );
};

export default App;