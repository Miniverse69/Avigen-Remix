
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { analyzeGenetics } from '../services/geminiService';
import { Cage, BreedingCycle, Egg, Species, Bird } from '../types';
import { t } from '../services/i18n';

interface BreedingManagerProps {
  initialCageId?: string | null;
}

const BreedingManager: React.FC<BreedingManagerProps> = ({ initialCageId }) => {
  const [cages, setCages] = useState<Cage[]>([]);
  const [selectedCageId, setSelectedCageId] = useState<string>('');
  const [activeCycle, setActiveCycle] = useState<BreedingCycle | null>(null);
  const [eggs, setEggs] = useState<Egg[]>([]);
  const [species, setSpecies] = useState<Species | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geneticReport, setGeneticReport] = useState<any>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = () => {
    const data = storageService.getData();
    const cageList = (data.cages || []).filter(c => c.currentMaleId && c.currentFemaleId);
    setCages(cageList);
    
    if (selectedCageId) {
      const cage = data.cages.find(c => c.id === selectedCageId);
      const cycle = storageService.getActiveCycleByCage(selectedCageId);
      
      if (cage) {
        const spec = (data.species || []).find(s => s.id === cage.speciesId);
        setSpecies(spec || null);
        
        if (cycle) {
          setActiveCycle(cycle);
          setEggs(storageService.getEggsByCycle(cycle.id));
        } else {
          setActiveCycle(null);
          setEggs([]);
        }
      }
    }
  };

  const handleAnalyze = async () => {
    if (!selectedCageId || isAnalyzing) return;
    const cage = cages.find(c => c.id === selectedCageId);
    if (!cage || !cage.currentMaleId || !cage.currentFemaleId) return;

    setIsAnalyzing(true);
    setGeneticReport(null);
    try {
      const male = storageService.getBirdById(cage.currentMaleId);
      const female = storageService.getBirdById(cage.currentFemaleId);
      if (male && female && species) {
        const report = await analyzeGenetics(male, female, species.name);
        setGeneticReport(report);
      }
    } catch (err) {
      console.error(err);
      setFeedback("Gagal melakukan analisis genetika. Periksa koneksi atau API Key.");
      setTimeout(() => setFeedback(null), 3000);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    loadData();
    if (initialCageId && !selectedCageId) {
      setSelectedCageId(initialCageId);
    }
    window.addEventListener('tetasq_global_sync', loadData);
    return () => window.removeEventListener('tetasq_global_sync', loadData);
  }, [initialCageId, selectedCageId]);

  const handleStartCycle = () => {
    if (!selectedCageId) return;
    const cage = cages.find(c => c.id === selectedCageId);
    if (!cage) return;

    const newCycle: BreedingCycle = {
      id: `cycle-${Date.now()}`,
      cageId: selectedCageId,
      maleId: cage.currentMaleId!,
      femaleId: cage.currentFemaleId!,
      startDate: new Date().toISOString().split('T')[0],
      status: 'Bertelur',
      totalEggs: 0,
      totalHatches: 0
    };

    storageService.addCycle(newCycle);
    loadData();
  };

  const handleAddEgg = () => {
    if (!activeCycle) return;
    if (!species) {
      notificationService.toast("Peringatan: Master Jenis belum disetel untuk kandang ini.", "error");
      return;
    }

    const layDate = new Date().toISOString().split('T')[0];
    const hatchDate = storageService.calculateHatchDate(layDate, species.hatchPeriod || 14);

    const newEgg: Egg = {
      id: `egg-${Date.now()}`,
      cycleId: activeCycle.id,
      eggNumber: eggs.length + 1,
      layDate: layDate,
      expectedHatchDate: hatchDate,
      status: 'Isi'
    };

    storageService.addEgg(newEgg);
    loadData();
  };

  const handleUpdateEggDate = (egg: Egg, newDate: string) => {
    storageService.updateEgg({ ...egg, expectedHatchDate: newDate });
    loadData();
  };

  const calculateDaysLeft = (expectedDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(expectedDate);
    const diff = target.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t('cage')} Aktif</label>
        <div className="flex flex-col sm:flex-row gap-4">
          <select 
            className="flex-1 px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:border-accent font-black text-slate-800 transition-all"
            value={selectedCageId}
            onChange={(e) => setSelectedCageId(e.target.value)}
          >
            <option value="">-- Pilih {t('cage')} --</option>
            {cages.map(c => (
              <option key={c.id} value={c.id}>UNIT {c.code} - {c.name}</option>
            ))}
          </select>
          {!activeCycle && selectedCageId && (
            <button 
              onClick={handleStartCycle}
              className="bg-accent text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-xl shadow-accent-glow"
            >
              {t('start_cycle')}
            </button>
          )}
        </div>
      </div>

      {activeCycle ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-950 text-white p-8 rounded-[2.8rem] shadow-2xl space-y-8 relative overflow-hidden border border-white/5">
              <div className="absolute inset-0 opacity-10 blur-[80px]" style={{ background: 'radial-gradient(circle, var(--p-accent), transparent 70%)' }}></div>
              
              <div className="relative z-10 flex justify-between items-center">
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-accent">SIKLUS HIDUP AKTIF</span>
                <span className="bg-accent/20 text-accent px-4 py-1.5 rounded-full text-[9px] font-black border border-accent/20 uppercase">
                  {activeCycle.status}
                </span>
              </div>
              <h3 className="relative z-10 text-3xl font-black italic tracking-tighter uppercase leading-none">{species?.name || t('unknown')}</h3>
              
              <div className="relative z-10 grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div className="space-y-1">
                  <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest">{t('total_eggs')}</p>
                  <p className="text-4xl font-black tracking-tighter italic">{eggs.length}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest">{t('hatch_period')}</p>
                  <p className="text-4xl font-black tracking-tighter italic">
                    {species?.hatchPeriod || '14'} <span className="text-[10px] font-normal text-slate-500 not-italic">{t('days')}</span>
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex flex-col gap-3">
                <button 
                  onClick={handleAddEgg}
                  className="w-full bg-white text-slate-950 py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest hover:bg-accent hover:text-white transition-all flex items-center justify-center gap-3 shadow-2xl active:scale-95"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 4v16m8-8H4" /></svg>
                  {t('add_egg')}
                </button>

                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full bg-accent/20 text-accent border border-accent/20 py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest hover:bg-accent hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  )}
                  {isAnalyzing ? 'Analyzing...' : 'AI Genetic Analysis'}
                </button>
              </div>
            </div>

            {geneticReport && (
              <div className="bg-white p-8 rounded-[2.8rem] border border-slate-100 shadow-xl space-y-6 animate-in slide-in-from-top-4 duration-500">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Genetic Forecast</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-accent italic">{geneticReport.qualityScore}</span>
                    <span className="text-[8px] font-black text-slate-300 uppercase">Score</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Mutations</p>
                    <p className="text-xs font-bold text-slate-700 leading-relaxed">{geneticReport.mutationProbability}</p>
                  </div>
                  <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                    <p className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-1">Health Risks</p>
                    <p className="text-xs font-bold text-rose-700 leading-relaxed">{geneticReport.healthRisks}</p>
                  </div>
                  <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                    <p className="text-[9px] font-black text-accent uppercase tracking-widest mb-1">Breeder Advice</p>
                    <p className="text-xs font-bold text-slate-600 leading-relaxed italic">"{geneticReport.breederAdvice}"</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Potential Outcomes</p>
                  <div className="flex flex-wrap gap-2">
                    {geneticReport.potentialOutcomes?.map((out: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[9px] font-bold uppercase">{out}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest ml-2 flex items-center gap-3">
               Daftar Telur
               <span className="h-1.5 w-1.5 rounded-full bg-accent animate-ping shadow-[0_0_8px_var(--p-accent)]"></span>
            </h3>
            {eggs.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-100 rounded-[3rem] py-24 text-center text-slate-300 font-black uppercase text-[10px] tracking-[0.3em]">
                Belum ada telur yang dicatat.
              </div>
            ) : (
              <div className="space-y-4">
                {eggs.map((egg) => {
                  const daysLeft = calculateDaysLeft(egg.expectedHatchDate);
                  return (
                    <div key={egg.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 group hover:shadow-xl hover:border-accent/20 transition-all">
                      <div className="h-20 w-20 rounded-[1.8rem] bg-slate-50 text-slate-900 flex flex-col items-center justify-center border border-slate-100 shadow-inner shrink-0 group-hover:bg-slate-950 group-hover:text-white transition-all">
                        <span className="text-[8px] font-black leading-none uppercase opacity-40">Butir</span>
                        <span className="text-3xl font-black tracking-tighter">{egg.eggNumber}</span>
                      </div>

                      <div className="flex-1 grid grid-cols-2 gap-8">
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tgl Lay</p>
                          <p className="text-sm font-black text-slate-800">{new Date(egg.layDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] font-black text-accent uppercase tracking-widest flex items-center gap-1">
                             {t('hatch_date')}
                             <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          </p>
                          <input 
                            type="date"
                            className="text-sm font-black text-slate-900 bg-accent/5 px-3 py-1.5 rounded-xl border border-accent/10 outline-none cursor-pointer focus:bg-accent focus:text-white transition-all"
                            value={egg.expectedHatchDate}
                            onChange={(e) => handleUpdateEggDate(egg, e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="bg-slate-950 px-8 py-5 rounded-3xl text-center min-w-[140px] shadow-xl relative overflow-hidden group-hover:scale-105 transition-transform">
                        <div className="absolute inset-0 opacity-10" style={{ background: 'linear-gradient(to top right, var(--p-accent), transparent)' }}></div>
                        <p className="relative z-10 text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Estimasi</p>
                        <p className={`relative z-10 text-3xl font-black italic tracking-tighter ${daysLeft <= 2 ? 'text-rose-500 animate-pulse' : 'text-accent'}`}>
                          {daysLeft} <span className="text-[10px] font-black uppercase not-italic opacity-60 ml-1">{t('days')}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-24 bg-white rounded-[4rem] border-2 border-dashed border-slate-100 text-center flex flex-col items-center gap-6">
           <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
           </div>
           <div className="space-y-2">
              <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[10px]">Station Offline</p>
              <p className="text-slate-300 font-medium italic text-sm">Silakan pilih kandang untuk memulai pemantauan siklus produksi.</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default BreedingManager;
