
import React, { useEffect, useState, useCallback } from 'react';
import { storageService } from '../services/storageService';
import { Bird, Cage, Egg, AppSettings, BreedingCycle } from '../types';
import BrandIcon from './BrandIcon';
import { t } from '../services/i18n';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<{
    birds: Bird[];
    cages: Cage[];
    cycles: BreedingCycle[];
    settings: AppSettings | null;
    stats: { totalEggs: number; totalHatches: number; hatchability: number };
    hatchingAlerts: { egg: Egg; cage: Cage | undefined }[];
  }>({
    birds: [],
    cages: [],
    cycles: [],
    settings: null,
    stats: { totalEggs: 0, totalHatches: 0, hatchability: 0 },
    hatchingAlerts: []
  });

  const load = useCallback(() => {
    try {
      const appState = storageService.getData();
      const stats = storageService.getBreedingStats();
      const today = new Date().toISOString().split('T')[0];
      
      const alerts = (appState.eggs || [])
        .filter(e => e?.expectedHatchDate === today && e?.status === 'Isi')
        .map(e => {
          const cycle = appState.cycles?.find(cy => cy.id === e.cycleId);
          const cage = appState.cages?.find(c => c.id === cycle?.cageId);
          return { egg: e, cage };
        });

      setData({
        birds: appState.birds || [],
        cages: appState.cages || [],
        cycles: appState.cycles || [],
        settings: appState.settings || null,
        stats,
        hatchingAlerts: alerts
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener('tetasq_global_sync', load);
    return () => window.removeEventListener('tetasq_global_sync', load);
  }, [load]);

  const activeCycles = (data.cycles || []).filter(c => c && !['Selesai', 'Gagal'].includes(c.status)).length;

  return (
    <div className="h-full flex flex-col overflow-y-auto overflow-x-hidden px-4 pt-2 pb-32 space-y-16 scrollbar-hide">
      
      {/* 1. BRAND IDENTITY - STATIC TEXT WITH AURA */}
      <section className="flex flex-col items-center text-center space-y-10 relative pt-20 pb-10">
        <div className="relative group z-10 scale-110">
           <div className="absolute inset-[-120px] opacity-30 blur-[100px] animate-pulse transition-colors duration-1000" style={{ background: 'radial-gradient(circle, var(--p-accent), transparent 70%)' }}></div>
           
           <div className="relative p-1.5 rounded-[4rem] bg-gradient-to-tr from-white/20 via-transparent to-white/10 shadow-2xl">
              <div className="h-48 w-48 md:h-56 md:w-56 rounded-[3.8rem] glass-card p-1.5 relative z-10 overflow-hidden ring-1 ring-white/25 bg-slate-950">
                 <div className="w-full h-full rounded-[3.6rem] overflow-hidden flex items-center justify-center relative bg-slate-900 shadow-[inset_0_0_80px_rgba(0,0,0,0.95)]">
                    {data.settings?.breederLogo ? (
                      <img src={data.settings.breederLogo} className="w-full h-full object-cover transition-transform duration-[4s] group-hover:scale-110" alt="Logo" />
                    ) : (
                      <BrandIcon className="w-28 h-28 md:w-36 md:h-36" theme={data.settings?.theme} glow={false} />
                    )}
                 </div>
              </div>
           </div>
        </div>

        <div className="space-y-6 relative z-10 max-w-5xl px-6">
           {/* NAMA PETERNAK: DIAM (STATIS) DENGAN EFEK DI SEKITARNYA */}
           <div className="relative inline-block">
             <div className="text-aura-bg"></div>
             <h1 className="text-7xl md:text-[7.5rem] font-black italic tracking-tighter static-prestige-text leading-[0.8] uppercase">
               {data.settings?.breederName || 'MASTER ELITE'}
             </h1>
           </div>
           
           <div className="space-y-4 pt-4">
             <p className="text-[13px] font-black tracking-[1.2em] uppercase italic opacity-90 text-accent flex items-center justify-center gap-4">
               <span className="h-[1px] w-8 bg-current opacity-30"></span>
               {t('quantum_link')}
               <span className="h-[1px] w-8 bg-current opacity-30"></span>
             </p>
             <p className="text-slate-500 font-semibold max-w-lg mx-auto leading-relaxed text-sm uppercase">
               Sistem Dokumentasi Genetika Peternak Elit
             </p>
           </div>
        </div>
      </section>

      {/* 2. HUB KONTROL */}
      <section className="px-1">
        <div className="bg-slate-950 text-white rounded-[4rem] border border-white/10 shadow-[0_50px_100px_-30px_rgba(0,0,0,0.6)] overflow-hidden relative">
           <div className="flex flex-col md:flex-row items-stretch relative z-10">
              <div className="flex-1 p-12 flex items-center gap-10 bg-gradient-to-br from-slate-900 to-black border-b md:border-b-0 md:border-r border-white/5">
                 <div className="relative">
                    <div className="h-10 w-10 rounded-full animate-ping opacity-20 absolute inset-0 bg-accent"></div>
                    <div className="h-10 w-10 rounded-full shadow-lg relative z-10 border-2 border-white/40 bg-accent"></div>
                 </div>
                 <div className="space-y-2 text-left">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent opacity-80">STATION STATUS: ONLINE</p>
                    <h3 className="text-3xl md:text-4xl font-black tracking-tighter uppercase italic leading-none text-white">{t('command_deck')}</h3>
                 </div>
              </div>
              
              <div className="p-12 flex items-center gap-16 justify-around bg-slate-900/40 backdrop-blur-md">
                 <div className="text-center">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{t('emergence_detected').toUpperCase()}</p>
                    <span className="text-7xl font-black text-white italic tracking-tighter leading-none">{data.hatchingAlerts.length}</span>
                 </div>
                 <div className="h-16 w-[1px] bg-white/10 opacity-30"></div>
                 <div className="text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest mb-3 text-accent">{t('active').toUpperCase()} SIKLUS</p>
                    <span className="text-7xl font-black italic tracking-tighter leading-none text-accent">{activeCycles}</span>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* 3. OPERASI KOMANDO - EXCLUSIVE SOLID RUNNING LINE */}
      <section className="space-y-10">
         <div className="px-8 flex items-center gap-8">
            <h3 className="text-[11px] font-black uppercase tracking-[0.8em] text-slate-400">OPERASI KOMANDO</h3>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-200 via-slate-100 to-transparent"></div>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-1">
            {[
              { id: 'groups', num: '00', title: 'KATALOG', sub: 'KOLEKSI BURUNG', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
              { id: 'cages', num: '01', title: t('zones').toUpperCase(), sub: 'BLOK KANDANG', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
              { id: 'breeding', num: '02', title: t('launch_production').toUpperCase(), sub: 'LOG PRODUKSI', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
              { id: 'offspring', num: '03', title: t('genetic_vault').toUpperCase(), sub: 'ASET GENETIK', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
              { id: 'identity', num: '04', title: t('dna_id_card').toUpperCase(), sub: 'PUSAT IDENTITAS', icon: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z' }
            ].map((op) => (
              <button 
                key={op.id}
                onClick={() => onNavigate?.(op.id)} 
                className="group active:scale-[0.98] transition-all duration-500 glass-card rounded-[3.8rem] overflow-hidden relative border border-slate-100 shadow-lg hover:shadow-2xl hover:-translate-y-2"
              >
                 {/* Solid Running Line - No Gradient (Garis Padat) */}
                 <div className="quantum-border-beam"></div>

                 <div className="stencil-number">{op.num}</div>
                 
                 <div className="h-44 flex gap-8 items-center px-10 bg-white/70 group-hover:bg-white transition-all duration-500 relative z-10">
                    <div className="h-16 w-16 rounded-[1.8rem] text-white flex items-center justify-center shrink-0 shadow-lg relative z-20 group-hover:rotate-6 transition-all duration-500 bg-accent">
                       <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8" d={op.icon} /></svg>
                    </div>
                    <div className="relative z-20 text-left">
                       <h4 className="text-3xl font-black uppercase tracking-tighter leading-tight text-slate-900 group-hover:scale-105 transition-all duration-500">
                         {op.title}
                       </h4>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 italic">{op.sub}</p>
                    </div>
                 </div>
              </button>
            ))}
         </div>
      </section>

      {/* 4. STATUS PRODUKSI */}
      <section className="px-1 pb-16">
        <div className="p-12 bg-slate-950 text-white border border-white/10 shadow-2xl rounded-[4rem] relative overflow-hidden transition-all duration-500 group">
           <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-transparent to-accent/5 opacity-40"></div>
           
           <div className="relative z-20 flex flex-col md:flex-row justify-between items-center gap-10 mb-10">
              <div className="space-y-5">
                 <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-5 py-2 rounded-full border border-white/10 w-fit">
                    <span className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse shadow-[0_0_12px_var(--p-accent)]"></span>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">DATA REAL-TIME</p>
                 </div>
                 <h3 className="text-5xl md:text-6xl font-black italic tracking-tighter uppercase leading-[0.8] text-white">
                    STATUS <br/> <span className="text-accent">PRODUKSI</span>
                 </h3>
              </div>
              
              <div className="text-right">
                 <span className="text-8xl md:text-9xl font-black italic tracking-tighter text-white leading-none block">{activeCycles}</span>
                 <p className="text-[11px] font-black uppercase tracking-widest mt-2 text-accent opacity-80 italic">SIKLUS AKTIF</p>
              </div>
           </div>
           
           <div className="relative z-20 grid grid-cols-2 gap-0 border-t border-white/5 pt-10">
              <div className="pr-8 border-r border-white/5">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{t('total_eggs').toUpperCase()}</p>
                 <span className="text-4xl font-black text-white italic tracking-tighter">{data.stats.totalEggs}</span>
              </div>
              <div className="text-right pl-8">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{t('hatch_efficiency').toUpperCase()}</p>
                 <span className="text-4xl font-black italic tracking-tighter text-accent">{data.stats.hatchability}%</span>
              </div>
           </div>
        </div>
      </section>

    </div>
  );
};

export default Dashboard;
