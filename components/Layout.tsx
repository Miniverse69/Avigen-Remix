
import React, { useEffect, useState, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { AppSettings } from '../types';
import { t } from '../services/i18n';
import BrandIcon from './BrandIcon';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [hatchCount, setHatchCount] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'error' | 'success' } | null>(null);

  const tabs = useMemo(() => [
    { id: 'dashboard', label: t('dashboard'), icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'groups', label: 'Katalog', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
    { id: 'species', label: t('species'), icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
    { id: 'identity', label: t('identity'), icon: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z' },
    { id: 'offspring', label: t('vault'), icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { id: 'breeding', label: t('life'), icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'breeding-results', label: 'Hasil', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: 'cages', label: t('zones'), icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'reports', label: 'Laporan', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'ai-editor', label: 'AI Edit', icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12z' },
    { id: 'settings', label: t('settings'), icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }
  ], []);

  const checkSync = () => {
    try {
      const data = storageService.getData();
      const today = new Date().toISOString().split('T')[0];
      const count = (data.eggs || []).filter(e => e?.expectedHatchDate === today && e?.status === 'Isi').length;
      setHatchCount(count);
      setSettings(data.settings || null);
      
      if (data.settings?.theme) {
        document.body.className = '';
        document.body.classList.add(`theme-${data.settings.theme}`);
      }
    } catch (e) {
      console.error("Layout Sync Error", e);
    }
  };

  useEffect(() => {
    checkSync();
    window.addEventListener('tetasq_global_sync', checkSync);
    
    const handleToast = (e: any) => {
      setToast(e.detail);
      setTimeout(() => setToast(null), 3000);
    };
    window.addEventListener('avigen_toast', handleToast);

    return () => {
      window.removeEventListener('tetasq_global_sync', checkSync);
      window.removeEventListener('avigen_toast', handleToast);
    };
  }, []);

  const activeIndex = tabs.findIndex(t => t.id === activeTab);
  const activeLabel = tabs.find(t => t.id === activeTab)?.label || 'AVIGEN';

  return (
    <div className="min-h-screen flex flex-col transition-all duration-500 bg-p-bg">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] animate-in slide-in-from-top-4 duration-500">
           <div className={`px-8 py-4 rounded-3xl shadow-2xl border flex items-center gap-4 backdrop-blur-xl ${
             toast.type === 'error' ? 'bg-rose-500/90 text-white border-rose-400' : 
             toast.type === 'success' ? 'bg-emerald-500/90 text-white border-emerald-400' : 
             'bg-slate-900/90 text-white border-slate-700'
           }`}>
              <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-widest">{toast.message}</span>
           </div>
        </div>
      )}
      <aside className="fixed left-0 top-0 bottom-0 hidden w-72 lg:flex flex-col z-50 p-6">
        <div className="h-full glass-card p-8 flex flex-col overflow-hidden relative border-none shadow-2xl">
          <div className="mb-12 relative z-10">
            <div className="h-20 w-20 bg-slate-950 rounded-[2.2rem] flex items-center justify-center shadow-2xl mb-6 group overflow-hidden border border-white/10">
               {settings?.breederLogo ? (
                 <img src={settings.breederLogo} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Logo" />
               ) : (
                 <BrandIcon className="w-12 h-12" theme={settings?.theme} />
               )}
            </div>
            <h2 className="text-xl font-black tracking-tighter uppercase italic leading-none text-slate-900 truncate">
               {settings?.breederName || 'MASTER'}
            </h2>
            <p className="text-[7px] font-black uppercase tracking-[0.8em] mt-3 text-accent animate-pulse">PRESTIGE EDITION</p>
          </div>

          <nav className="flex-1 space-y-6 overflow-y-auto pr-2 scrollbar-hide relative z-10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-5 text-[9px] font-black tracking-[0.2em] transition-all group py-1 ${
                  activeTab === tab.id ? 'text-slate-900 translate-x-2' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div 
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${activeTab === tab.id ? 'scale-[2.8] bg-accent shadow-[0_0_10px_var(--p-accent)]' : 'bg-current opacity-20'}`}
                ></div>
                {tab.label.toUpperCase()}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <div className="lg:ml-72 flex-1 flex flex-col">
        <header className="px-6 lg:px-12 py-8 sticky top-0 z-40 backdrop-blur-xl bg-p-bg/80 border-b border-slate-100">
           <div className="max-w-6xl mx-auto flex items-center justify-between relative z-10">
              <div className="flex items-center gap-5">
                 {activeTab !== 'dashboard' && (
                   <button 
                     onClick={() => setActiveTab('dashboard')}
                     className="h-12 flex items-center gap-4 bg-slate-950 text-white rounded-2xl pl-3 pr-6 hover:bg-slate-800 transition-all shadow-xl group"
                   >
                     <div className="h-8 w-8 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-slate-900 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" />
                        </svg>
                     </div>
                     <span className="text-[9px] font-black uppercase tracking-[0.2em]">{t('back')}</span>
                   </button>
                 )}
                 <div>
                    <h1 className="text-[10px] font-black uppercase tracking-[0.4em] leading-none text-slate-900">
                      {activeTab === 'dashboard' ? 'AVIGEN' : activeLabel} 
                      <span className="ml-2 text-accent">PRESTIGE</span>
                    </h1>
                 </div>
              </div>
              
              <div className="flex items-center gap-6">
                 <button 
                   onClick={() => setActiveTab('dashboard')}
                   className={`relative h-12 w-12 rounded-2xl flex items-center justify-center transition-all ${hatchCount > 0 ? 'bg-rose-50 text-rose-600 animate-pulse border border-rose-100 shadow-lg' : 'bg-slate-50 text-slate-400'}`}
                 >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {hatchCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-5 w-5 bg-rose-600 text-white text-[9px] font-black rounded-full flex items-center justify-center ring-4 ring-white">
                        {hatchCount}
                      </span>
                    )}
                 </button>

                 <div className="h-11 w-11 rounded-xl bg-slate-950 p-0.5 shadow-lg overflow-hidden border border-white/10">
                    <div className="w-full h-full bg-slate-900 rounded-[0.6rem] overflow-hidden flex items-center justify-center">
                       {settings?.breederLogo ? <img src={settings.breederLogo} className="w-full h-full object-cover" alt="Logo" /> : <BrandIcon className="w-6 h-6" theme={settings?.theme} glow={false} />}
                    </div>
                 </div>
              </div>
           </div>
        </header>

        <main className="flex-1 px-6 lg:px-12 max-w-6xl mx-auto w-full pt-6 pb-44">
           {children}
        </main>
      </div>

      <div className="fixed bottom-10 left-0 right-0 lg:hidden px-6 z-[1000] pointer-events-none">
        <div className="max-w-md mx-auto relative pointer-events-auto">
          <nav className="glass-card h-20 bg-white/80 backdrop-blur-3xl border border-white/50 shadow-2xl flex items-center justify-between px-2 relative overflow-visible rounded-3xl">
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-14 rounded-2xl transition-all duration-500 shadow-lg z-0"
                style={{ 
                  left: `${(activeIndex * (100 / tabs.length)) + 1}%`,
                  width: `${(100 / tabs.length) - 2}%`,
                  backgroundColor: 'white',
                  border: '1px solid var(--p-accent)'
                }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-accent shadow-[0_0_8px_var(--p-accent)]"></div>
              </div>

              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 flex flex-col items-center justify-center h-full transition-all duration-500 ${activeTab === tab.id ? 'z-10' : 'opacity-30'}`}
                >
                  <div className={`transition-all duration-500 ${activeTab === tab.id ? 'scale-125 -translate-y-1 text-accent' : 'scale-100 text-slate-500'}`}>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === tab.id ? "3" : "2.5"} d={tab.icon} />
                    </svg>
                  </div>
                </button>
              ))}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Layout;
