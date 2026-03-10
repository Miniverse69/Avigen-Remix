
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import BrandIcon from './BrandIcon';

const Roadmap: React.FC = () => {
  const [theme, setTheme] = useState(storageService.getSettings().theme);

  useEffect(() => {
    const sync = () => setTheme(storageService.getSettings().theme);
    window.addEventListener('tetasq_global_sync', sync);
    return () => window.removeEventListener('tetasq_global_sync', sync);
  }, []);

  const phases = [
    {
      title: "Phase 1: MVP & Core Systems",
      status: "completed",
      date: "Q1 2024",
      items: [
        "Arsitektur Offline-first dengan LocalStorage",
        "Sistem manajemen data burung & kandang",
        "Digital Card Generator (JPEG Export)",
        "Fitur Backup & Restore data lokal"
      ]
    },
    {
      title: "Phase 2: Breeder Field Testing",
      status: "active",
      date: "Q2 2024",
      items: [
        "Uji coba langsung oleh komunitas peternak",
        "Validasi akurasi prediksi penetasan otomatis",
        "Optimasi UI untuk penggunaan satu tangan di kandang",
        "Integrasi AI Image Editor (Gemini AI)"
      ]
    },
    {
      title: "Phase 3: Optimization & Sync",
      status: "upcoming",
      date: "Q3 2024",
      items: [
        "Sinkronisasi Cloud antar perangkat (Premium)",
        "Kompresi gambar otomatis untuk hemat memori",
        "Custom Template Sertifikat Digital",
        "Dashboard analitik produktivitas tahunan"
      ]
    },
    {
      title: "Phase 4: Global Distribution",
      status: "upcoming",
      date: "Q4 2024",
      items: [
        "Rilis resmi Google Play Store & App Store",
        "Sistem Billing & Membership Premium",
        "API Integration untuk marketplace burung",
        "Multi-language support (English & Arabic)"
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-24 pb-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* APP ICON SHOWCASE */}
      <section className="text-center space-y-12">
        <div className="space-y-4">
           <span className="text-[10px] font-black uppercase tracking-[0.5em]" style={{ color: 'var(--p-accent)' }}>Brand Identity Lab</span>
           <h2 className="text-5xl font-black text-slate-900 tracking-tighter italic uppercase">Play Store Preview</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-16 items-center">
           {/* The High-End App Icon */}
           <div className="group relative">
              <div className="absolute -inset-10 blur-[100px] opacity-20 group-hover:opacity-40 transition-opacity duration-1000" style={{ backgroundColor: 'var(--p-accent)' }}></div>
              <div className="h-48 w-48 bg-slate-950 rounded-[3.5rem] p-8 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] border-4 border-white/5 relative overflow-hidden flex items-center justify-center">
                 <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-white/10 opacity-50"></div>
                 <BrandIcon className="w-24 h-24" theme={theme} glow={true} />
                 {/* Glass Reflection */}
                 <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/5 -skew-y-12 translate-y-[-50%] group-hover:translate-y-[150%] transition-transform duration-[2s]"></div>
              </div>
              <p className="mt-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Master Icon V1.2</p>
           </div>

           <div className="space-y-6 text-left max-w-xs">
              <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                 <h4 className="text-sm font-black text-slate-900 mb-2 uppercase tracking-tighter">Icon Philosophy</h4>
                 <p className="text-xs text-slate-500 leading-relaxed italic">"Perpaduan siluet Avian geometris dengan DNA helix dinamis, melambangkan kontrol penuh atas masa depan genetik peternakan Anda."</p>
              </div>
              <div className="flex gap-4">
                 <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full w-full animate-pulse" style={{ background: 'var(--p-grad)' }}></div></div>
              </div>
           </div>
        </div>
      </section>

      <div className="text-center space-y-3 pt-12 border-t border-slate-200/50">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Development Roadmap</h2>
        <p className="text-slate-500">Perjalanan kami membangun asisten ternak terbaik untuk Indonesia.</p>
      </div>

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
        {phases.map((phase, index) => (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            {/* Dot icon */}
            <div 
              className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${
                phase.status === 'completed' ? 'text-white' : 
                phase.status === 'active' ? 'bg-amber-500 animate-pulse' : 'bg-slate-300'
              }`}
              style={{ backgroundColor: phase.status === 'completed' ? 'var(--p-accent)' : undefined }}
            >
              {phase.status === 'completed' && (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              )}
            </div>

            {/* Content card */}
            <div className="w-[calc(100%-4rem)] md:w-[45%] bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <span 
                  className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                    phase.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                    phase.status === 'active' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'
                  }`}
                  style={phase.status === 'completed' ? { backgroundColor: 'var(--p-bg)', color: 'var(--p-accent)' } : {}}
                >
                  {phase.status}
                </span>
                <time className="font-bold text-xs text-slate-400">{phase.date}</time>
              </div>
              <h3 className="text-lg font-black text-slate-800 mb-4">{phase.title}</h3>
              <ul className="space-y-3">
                {phase.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: 'var(--p-accent)' }}></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Play Store Teaser */}
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white text-center space-y-6 shadow-2xl overflow-hidden relative">
         <div className="absolute top-0 right-0 w-64 h-64 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-20" style={{ backgroundColor: 'var(--p-accent)' }}></div>
         <h4 className="text-2xl font-bold">Siap Go Public!</h4>
         <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
            Kami sedang mempersiapkan segalanya untuk rilis di Play Store. Nantikan fitur Premium dengan sinkronisasi Cloud otomatis.
         </p>
         <div className="flex flex-col sm:flex-row gap-4 justify-center items-center opacity-50 cursor-not-allowed">
            <div className="h-14 w-44 bg-slate-800 rounded-2xl border border-slate-700 flex items-center px-4 gap-3">
               <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M17.523 15.3414L20.355 12.5094C21.033 11.8314 21.033 10.7414 20.355 10.0634L17.523 7.23142V15.3414ZM4.54297 3.32742C4.30197 3.42142 4.09097 3.59042 3.93197 3.81842L12.553 12.4394L16.109 8.88342L4.54297 3.32742ZM3.18797 5.15042C3.06697 5.43242 3 5.74142 3 6.07442V17.9254C3 18.2584 3.06697 18.5674 3.18797 18.8494L11.846 12.4394L3.18797 5.15042ZM4.54297 20.6724L16.109 15.0224L12.553 11.4664L3.93197 20.0874C4.09097 20.3154 4.30197 20.4844 4.54297 20.5784V20.6724Z"/></svg>
               <div className="text-left">
                  <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">Get it on</p>
                  <p className="text-sm font-bold">Google Play</p>
               </div>
            </div>
            <p className="text-xs text-slate-500 italic">Coming Soon - Q4 2025</p>
         </div>
      </div>
    </div>
  );
};

export default Roadmap;
