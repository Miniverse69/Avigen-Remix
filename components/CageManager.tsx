
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { Cage, Bird, Species } from '../types';
import { t } from '../services/i18n';

interface CageManagerProps {
  onManageProduction?: (cageId: string) => void;
}

const CageManager: React.FC<CageManagerProps> = ({ onManageProduction }) => {
  const [cages, setCages] = useState<Cage[]>([]);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [suggestedMales, setSuggestedMales] = useState<Bird[]>([]);
  const [suggestedFemales, setSuggestedFemales] = useState<Bird[]>([]);

  const [newCage, setNewCage] = useState<Partial<Cage>>({
    code: '',
    name: '',
    speciesId: '',
    type: 'Ternak',
    traits: '',
    currentMaleId: '',
    currentFemaleId: ''
  });

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    if (newCage.speciesId) {
      const males = storageService.getBirdsBySpeciesAndGender(newCage.speciesId, 'Jantan');
      const females = storageService.getBirdsBySpeciesAndGender(newCage.speciesId, 'Betina');
      setSuggestedMales(males);
      setSuggestedFemales(females);
      
      if (!newCage.code) {
        const spec = speciesList.find(s => s.id === newCage.speciesId);
        if (spec) {
          const prefix = spec.name.substring(0, 2).toUpperCase();
          setNewCage(prev => ({ ...prev, code: `${prefix}-` }));
        }
      }
    } else {
      setSuggestedMales([]);
      setSuggestedFemales([]);
    }
  }, [newCage.speciesId, speciesList]);

  const refreshData = () => {
    const allCages = storageService.getCages();
    setCages(allCages);
    setSpeciesList(storageService.getAllSpecies());
  };

  const handleAddCage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCage.code || !newCage.speciesId) {
      notificationService.toast("Mohon isi Kode Kandang dan Jenis Burung.", "error");
      return;
    }

    const cageToAdd: Cage = {
      id: Date.now().toString(),
      speciesId: newCage.speciesId,
      code: newCage.code,
      name: newCage.name || `Kandang ${newCage.code}`,
      type: newCage.type as any || 'Ternak',
      currentMaleId: newCage.currentMaleId || '',
      currentFemaleId: newCage.currentFemaleId || '',
      traits: newCage.traits || '',
      status: 'Istirahat'
    };

    storageService.addCage(cageToAdd);
    setNewCage({ code: '', name: '', speciesId: '', type: 'Ternak', traits: '', currentMaleId: '', currentFemaleId: '' });
    setShowAddForm(false);
    refreshData();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus data kandang ini secara permanen?')) {
      storageService.deleteCage(id);
      refreshData();
    }
  };

  const displayParentName = (val?: string) => {
    if (!val) return '-';
    const bird = storageService.getBirds().find(b => b.id === val || b.ringId === val);
    return bird ? `${bird.name} (${bird.ringId})` : val;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Manajemen {t('zones')}</h2>
          <p className="text-slate-500 text-sm font-medium">Pengelompokan kandang spesifik berdasarkan blok jenis burung.</p>
        </div>
        <button 
          onClick={() => {
            setShowAddForm(!showAddForm);
            if (!showAddForm) {
              setNewCage({ code: '', name: '', speciesId: '', type: 'Ternak', traits: '', currentMaleId: '', currentFemaleId: '' });
            }
          }}
          className={`h-14 px-8 rounded-2xl font-black flex items-center gap-2 transition-all shadow-xl ${
            showAddForm ? 'bg-slate-200 text-slate-700 shadow-none' : 'bg-accent text-white shadow-accent-glow hover:brightness-110'
          }`}
        >
          {showAddForm ? t('cancel') : `+ ${t('add_new')}`}
        </button>
      </div>

      {!showAddForm && (
        <div className="flex flex-wrap gap-3 pb-2 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setSelectedSpeciesId('all')}
            className={`px-6 py-4 rounded-2xl text-[9px] font-black uppercase tracking-[0.15em] transition-all whitespace-nowrap border-2 ${
              selectedSpeciesId === 'all' 
              ? 'bg-slate-900 border-slate-900 text-white shadow-lg' 
              : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'
            }`}
          >
            Semua Blok
          </button>
          {speciesList.map(s => (
            <button 
              key={s.id}
              onClick={() => setSelectedSpeciesId(s.id)}
              className={`px-6 py-4 rounded-2xl text-[9px] font-black uppercase tracking-[0.15em] transition-all whitespace-nowrap border-2 ${
                selectedSpeciesId === s.id 
                ? 'bg-accent border-accent text-white shadow-lg' 
                : 'bg-white border-slate-100 text-slate-400 hover:border-accent hover:text-accent'
              }`}
            >
              Blok {s.name}
            </button>
          ))}
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleAddCage} className="bg-white p-8 md:p-12 rounded-[3.5rem] border border-slate-100 shadow-2xl space-y-10 animate-in zoom-in-95 duration-300">
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Konfigurasi Unit Kandang</h3>
            <p className="text-slate-400 text-sm font-medium">Input manual indukan atau pilih dari daftar koleksi genetik Anda.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-accent ml-1">1. {t('species')} (Wajib)</label>
              <select 
                required
                className="w-full px-6 py-5 rounded-3xl bg-slate-50 border-2 border-slate-100 focus:border-accent outline-none transition-all font-black text-slate-700"
                value={newCage.speciesId}
                onChange={e => setNewCage({...newCage, speciesId: e.target.value})}
              >
                <option value="">Pilih Jenis...</option>
                {speciesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">2. Nomor / Kode Unit</label>
              <input 
                required
                placeholder="Misal: LB-01"
                className="w-full px-6 py-5 rounded-3xl bg-slate-50 border-2 border-slate-100 focus:border-accent outline-none transition-all font-black text-slate-800 uppercase"
                value={newCage.code}
                onChange={e => setNewCage({...newCage, code: e.target.value})}
              />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 ml-1">3. {t('male').toUpperCase()} ♂️</label>
              <input 
                list="male-suggestions"
                placeholder="Cari ID Ring Jantan..."
                className="w-full px-6 py-5 rounded-3xl bg-blue-50/20 border-2 border-blue-100/30 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                value={newCage.currentMaleId}
                onChange={e => setNewCage({...newCage, currentMaleId: e.target.value})}
              />
              <datalist id="male-suggestions">
                {suggestedMales.map(b => (
                  <option key={b.id} value={b.ringId}>{b.name} [{b.ringId}]</option>
                ))}
              </datalist>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500 ml-1">4. {t('female').toUpperCase()} ♀️</label>
              <input 
                list="female-suggestions"
                placeholder="Cari ID Ring Betina..."
                className="w-full px-6 py-5 rounded-3xl bg-rose-50/20 border-2 border-rose-100/30 focus:border-rose-500 outline-none transition-all font-bold text-slate-700"
                value={newCage.currentFemaleId}
                onChange={e => setNewCage({...newCage, currentFemaleId: e.target.value})}
              />
              <datalist id="female-suggestions">
                {suggestedFemales.map(b => (
                  <option key={b.id} value={b.ringId}>{b.name} [{b.ringId}]</option>
                ))}
              </datalist>
            </div>

            <div className="md:col-span-2 lg:col-span-1 space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">5. {t('traits')}</label>
              <input 
                placeholder="Misal: Split Albino x Biola"
                className="w-full px-6 py-5 rounded-3xl bg-slate-50 border-2 border-slate-100 focus:border-accent outline-none transition-all font-medium text-slate-600"
                value={newCage.traits}
                onChange={e => setNewCage({...newCage, traits: e.target.value})}
              />
            </div>
          </div>
          
          <div className="flex justify-end pt-8">
            <button 
              type="submit" 
              className="bg-slate-950 text-white px-16 py-6 rounded-3xl font-black shadow-2xl hover:bg-accent transition-all flex items-center gap-3"
            >
              {t('save')} Unit Kandang
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-16">
        {speciesList
          .filter(s => selectedSpeciesId === 'all' || selectedSpeciesId === s.id)
          .map(species => {
            const speciesCages = cages.filter(c => c.speciesId === species.id);
            if (speciesCages.length === 0 && selectedSpeciesId !== species.id) return null;
            
            return (
              <div key={species.id} className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="flex items-center gap-4 px-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse shadow-[0_0_10px_var(--p-accent)]"></div>
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-[0.2em]">
                    Blok {species.name} <span className="text-slate-300 ml-2 font-bold">({speciesCages.length})</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {speciesCages.map(cage => (
                    <div key={cage.id} className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all group relative overflow-hidden">
                      <div className="space-y-8">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-5">
                            <div className="h-20 w-20 rounded-[1.8rem] bg-slate-900 text-white flex flex-col items-center justify-center shadow-xl border border-white/5">
                              <span className="text-[9px] font-black opacity-30 leading-none mb-1 uppercase">Unit</span>
                              <span className="text-3xl font-black leading-none">{cage.code}</span>
                            </div>
                            <div>
                              <h4 className="font-black text-slate-800 tracking-tight text-lg leading-tight">{cage.name}</h4>
                              <span className="text-[9px] font-black uppercase text-accent tracking-widest">{cage.status || 'Istirahat'}</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleDelete(cage.id)}
                            className="h-10 w-10 bg-slate-50 text-slate-300 rounded-xl flex items-center justify-center hover:bg-rose-50 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-blue-50/40 p-5 rounded-[1.8rem] border border-blue-100/20">
                             <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1">♂️ {t('male')}</p>
                             <p className="text-[10px] font-black text-slate-700 truncate">{displayParentName(cage.currentMaleId)}</p>
                          </div>
                          <div className="bg-rose-50/40 p-5 rounded-[1.8rem] border border-rose-100/20">
                             <p className="text-[8px] font-black text-rose-400 uppercase tracking-widest mb-1">♀️ {t('female')}</p>
                             <p className="text-[10px] font-black text-slate-700 truncate">{displayParentName(cage.currentFemaleId)}</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-6 rounded-[1.8rem] border border-slate-100 shadow-inner">
                           <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('traits')}</p>
                           <p className="text-[10px] text-slate-500 italic font-medium leading-relaxed">{cage.traits || 'Belum ada catatan genetik.'}</p>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-slate-50">
                         <button 
                           onClick={() => onManageProduction?.(cage.id)}
                           className="w-full h-14 bg-accent/10 text-accent rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-sm flex items-center justify-center gap-2"
                         >
                            {t('launch_production')} &rarr;
                         </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default CageManager;
