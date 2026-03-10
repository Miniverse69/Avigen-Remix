
import React, { useState, useRef, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { backupService } from '../services/backupService';
import { AppSettings, AppTheme, AppLanguage } from '../types';
import { t } from '../services/i18n';

const SettingsManager: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [tempSettings, setTempSettings] = useState<AppSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = storageService.getSettings();
    setSettings(s);
    setTempSettings(s);
  }, []);

  if (!tempSettings) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTempSettings({ ...tempSettings, [name]: value });
  };

  const setTheme = (newTheme: AppTheme) => {
    const updated = { ...tempSettings, theme: newTheme };
    setTempSettings(updated);
    storageService.updateSettings(updated);
    
    // Apply theme globally
    document.body.className = '';
    document.body.classList.add(`theme-${newTheme}`);
    
    window.dispatchEvent(new CustomEvent('tetasq_global_sync'));
  };

  const setLanguage = (newLang: AppLanguage) => {
    const updated = { ...tempSettings, language: newLang };
    setTempSettings(updated);
    storageService.updateSettings(updated);
    window.dispatchEvent(new CustomEvent('tetasq_global_sync'));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempSettings({ ...tempSettings, breederLogo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setTimeout(() => {
      storageService.updateSettings(tempSettings);
      setSettings(tempSettings);
      setIsSaving(false);
      setSaveSuccess(true);
      window.dispatchEvent(new CustomEvent('tetasq_global_sync'));
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const themes: { id: AppTheme; color: string; label: string }[] = [
    { id: 'emerald_elite', color: '#10b981', label: 'Jade' },
    { id: 'imperial_ruby', color: '#e11d48', label: 'Ruby' },
    { id: 'majestic_midnight', color: '#f59e0b', label: 'Amber' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32 animate-in fade-in duration-700">
      
      {/* 1. ELITE HEADER */}
      <div className="flex justify-between items-end px-2">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-accent uppercase tracking-[0.4em] ml-1">Command Control</p>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase leading-none">
            Settings
          </h1>
        </div>
        <div className="text-right">
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Version 25.1 Platinum</p>
        </div>
      </div>

      {/* 2. BREEDER PASSPORT */}
      <section className="glass-card rounded-[3rem] overflow-hidden border border-slate-100 shadow-2xl relative">
         <div className="p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 bg-white/60">
            {/* Avatar Circle */}
            <div 
              onClick={() => logoInputRef.current?.click()}
              className="relative group cursor-pointer"
            >
               <div className="h-32 w-32 rounded-full p-1.5 bg-slate-900 shadow-2xl relative z-10 overflow-hidden ring-4 ring-white">
                  {tempSettings.breederLogo ? (
                    <img src={tempSettings.breederLogo} className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center rounded-full">
                       <svg className="w-10 h-10 text-accent opacity-40" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                    </div>
                  )}
               </div>
               <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
               </div>
               <input type="file" ref={logoInputRef} className="hidden" onChange={handleLogoUpload} accept="image/*" />
            </div>

            {/* Input Fields */}
            <div className="flex-1 w-full space-y-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Peternak</label>
                     <input 
                       name="breederName" 
                       value={tempSettings.breederName} 
                       onChange={handleInputChange} 
                       className="w-full h-14 bg-slate-50 rounded-2xl border border-slate-100 px-6 font-black text-slate-800 outline-none focus:border-accent uppercase text-sm transition-all" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Kontak</label>
                     <input 
                       name="breederPhone" 
                       value={tempSettings.breederPhone} 
                       onChange={handleInputChange} 
                       className="w-full h-14 bg-slate-50 rounded-2xl border border-slate-100 px-6 font-bold text-slate-600 outline-none focus:border-accent text-sm transition-all" 
                     />
                  </div>
               </div>
               <button 
                 onClick={handleSaveProfile}
                 className={`w-full h-14 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl transition-all ${
                   saveSuccess ? 'bg-accent text-white' : 'bg-slate-950 text-white hover:bg-accent hover:shadow-accent-glow'
                 }`}
               >
                 {isSaving ? 'Synching...' : saveSuccess ? '✓ Profile Updated' : 'Update Global Profile'}
               </button>
            </div>
         </div>
      </section>

      {/* 3. ENVIRONMENT & LOCALIZATION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Theme Picker */}
         <section className="glass-card p-8 rounded-[2.5rem] flex flex-col justify-between shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Environment Theme</p>
            <div className="flex items-center justify-between gap-4">
               {themes.map(t => (
                 <button 
                   key={t.id}
                   onClick={() => setTheme(t.id)}
                   className={`flex-1 h-20 rounded-[1.5rem] flex flex-col items-center justify-center transition-all border-2 gap-2 ${
                     tempSettings.theme === t.id ? 'border-accent bg-white scale-105 shadow-xl' : 'border-transparent bg-slate-50 opacity-40 hover:opacity-80'
                   }`}
                 >
                    <div className="h-6 w-6 rounded-full shadow-lg" style={{ backgroundColor: t.color }}></div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-900">{t.label}</span>
                 </button>
               ))}
            </div>
         </section>

         {/* Language Picker */}
         <section className="glass-card p-8 rounded-[2.5rem] flex flex-col justify-between shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Localization</p>
            <div className="flex p-2 bg-slate-100 rounded-[1.8rem] h-20">
               <button 
                 onClick={() => setLanguage('id')}
                 className={`flex-1 rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest transition-all ${
                   tempSettings.language === 'id' ? 'bg-white shadow-md text-slate-900' : 'text-slate-400'
                 }`}
               >
                 Bahasa
               </button>
               <button 
                 onClick={() => setLanguage('en')}
                 className={`flex-1 rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest transition-all ${
                   tempSettings.language === 'en' ? 'bg-white shadow-md text-slate-900' : 'text-slate-400'
                 }`}
               >
                 English
               </button>
            </div>
         </section>
      </div>

      {/* 4. SYSTEM MAINTENANCE */}
      <section className="bg-slate-950 rounded-[3.5rem] p-10 md:p-14 text-white relative overflow-hidden shadow-2xl border border-white/5">
         <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(circle at 100% 0%, var(--p-accent), transparent 60%)' }}></div>
         
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-2">
               <h4 className="text-2xl font-black italic tracking-tighter uppercase leading-none">System Maintenance</h4>
               <p className="text-[9px] font-black text-accent uppercase tracking-widest opacity-80 italic animate-pulse">Advanced Data Engine Status: Nominal</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4">
               <button 
                 onClick={() => backupService.exportToJSON()}
                 className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-accent transition-all flex items-center gap-4 text-[10px] font-black uppercase tracking-widest"
               >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                  Export
               </button>
               <button 
                 onClick={() => importInputRef.current?.click()}
                 className="h-14 px-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-blue-600 transition-all flex items-center gap-4 text-[10px] font-black uppercase tracking-widest"
               >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L4 8m4-4v12"/></svg>
                  Import
               </button>
               <input type="file" ref={importInputRef} className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if(f) { await backupService.importFromJSON(f); window.location.reload(); }}} />
            </div>
         </div>
      </section>

    </div>
  );
};

export default SettingsManager;
