
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BirdGroups from './components/BirdGroups';
import AIEditor from './components/AIEditor';
import SpeciesManager from './components/SpeciesManager';
import CageManager from './components/CageManager';
import BreedingManager from './components/BreedingManager';
import SettingsManager from './components/SettingsManager';
import OffspringManager from './components/OffspringManager';
import IdentityManager from './components/IdentityManager';
import BreedingResults from './components/BreedingResults';
import ReportManager from './components/ReportManager';
import Roadmap from './components/Roadmap';
import { storageService } from './services/storageService';
import { notificationService } from './services/notificationService';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isReady, setIsReady] = useState(false);

  const syncTheme = () => {
    try {
      const settings = storageService.getSettings();
      if (settings && settings.theme) {
        document.body.className = ''; 
        document.body.classList.add(`theme-${settings.theme}`);
      }
    } catch (e) {
      console.error("Theme Sync Error", e);
    }
  };

  useEffect(() => {
    const boot = async () => {
      try {
        storageService.initStorage();
        syncTheme();
        
        // Secondary systems in try-catch to prevent boot failure
        try {
          notificationService.checkDailyHatch();
        } catch (e) {
          console.warn("Notification system failed", e);
        }
        
      } catch (err) {
        console.error("Critical Boot Error", err);
      } finally {
        setIsReady(true);
        const loader = document.getElementById('initial-loader');
        if (loader) {
          loader.style.opacity = '0';
          setTimeout(() => loader.remove(), 500);
        }
      }
    };
    boot();

    const handleSync = () => syncTheme();
    window.addEventListener('tetasq_global_sync', handleSync);
    return () => window.removeEventListener('tetasq_global_sync', handleSync);
  }, []);

  if (!isReady) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onNavigate={setActiveTab} />;
      case 'groups': return <BirdGroups />;
      case 'identity': return <IdentityManager />;
      case 'offspring': return <OffspringManager />;
      case 'breeding': return <BreedingManager initialCageId={null} />;
      case 'breeding-results': return <BreedingResults />;
      case 'reports': return <ReportManager />;
      case 'species': return <SpeciesManager />;
      case 'cages': return <CageManager onManageProduction={(id) => { setActiveTab('breeding'); }} />;
      case 'settings': return <SettingsManager />;
      case 'ai-editor': return <AIEditor />;
      case 'roadmap': return <Roadmap />;
      default: return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="animate-in fade-in duration-700">
        {renderContent()}
      </div>
    </Layout>
  );
};

const App: React.FC = () => {
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    const handleReset = () => setResetKey(prev => prev + 1);
    window.addEventListener('tetasq_hard_reset', handleReset);
    return () => window.removeEventListener('tetasq_hard_reset', handleReset);
  }, []);

  return <div key={resetKey}><AppContent /></div>;
};

export default App;
