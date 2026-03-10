
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Bird, Species, AppSettings } from '../types';
import DigitalCardGenerator from './DigitalCardGenerator';
import { t } from '../services/i18n';

const IdentityManager: React.FC = () => {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cardTarget, setCardTarget] = useState<Bird | null>(null);

  const refreshData = () => {
    const data = storageService.getData();
    setBirds(data.birds || []);
    setSpeciesList(data.species || []);
    setSettings(data.settings);
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('tetasq_global_sync', refreshData);
    return () => window.removeEventListener('tetasq_global_sync', refreshData);
  }, []);

  const filteredBirds = birds.filter(b => 
    b.ringId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const showSampleCard = () => {
    const sampleBird: Bird = {
      id: 'sample-001',
      name: 'KING KACOR ELITE',
      ringId: 'TETASQ-PRO-2025',
      gender: 'Jantan',
      speciesId: 'sample-sp',
      birthDate: '2023-01-15',
      fatherId: 'LEGEND-MALE',
      motherId: 'QUEEN-FEMALE',
      status: 'Aktif',
      traits: 'Split Albino, Biola Blue Mutation',
      imageUrl: 'https://images.unsplash.com/photo-1444464666168-49d633b867ad?auto=format&fit=crop&q=80&w=800'
    };

    const sampleSpecies: Species = {
      id: 'sample-sp',
      name: 'MURAI BATU MEDAN',
      hatchPeriod: 14,
      groupId: 'kicau'
    };

    setCardTarget(sampleBird);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <p className="text-[10px] font-black text-accent uppercase tracking-[0.4em] ml-1">Official Document</p>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">DNA <span className="text-accent">ID Cards</span></h2>
          <p className="text-slate-400 text-sm font-medium mt-2">Pusat pencetakan sertifikat identitas silsilah digital.</p>
        </div>
        <button 
          onClick={showSampleCard}
          className="h-14 px-8 rounded-2xl bg-accent-glow text-accent border border-accent/10 font-black text-[10px] uppercase tracking-widest hover:bg-accent hover:text-white transition-all flex items-center gap-2 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          Lihat Contoh Kartu
        </button>
      </div>

      <div className="glass-card p-6 border-white/40 bg-white/40">
        <div className="relative">
          <svg className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input 
            type="text" 
            placeholder="Cari Ring ID atau Nama Burung..." 
            className="w-full h-16 pl-14 pr-8 rounded-2xl bg-white/60 border border-slate-200 outline-none focus:border-accent font-bold text-slate-700 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBirds.length === 0 ? (
          <div className="col-span-full py-24 text-center glass-card border-dashed">
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Data Tidak Ditemukan</p>
             <button onClick={showSampleCard} className="mt-4 text-accent font-bold text-xs underline">Klik untuk melihat contoh desain kartu</button>
          </div>
        ) : (
          filteredBirds.map((bird) => {
            const species = speciesList.find(s => s.id === bird.speciesId);
            return (
              <div key={bird.id} className="glass-card p-6 bg-white/60 hover:shadow-2xl hover:-translate-y-2 transition-all group border-white/50">
                <div className="flex items-center gap-5">
                   <div className="h-16 w-16 rounded-2xl bg-slate-900 overflow-hidden shadow-xl">
                      {bird.imageUrl ? (
                        <img src={bird.imageUrl} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white font-black italic">Q</div>
                      )}
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className="font-black text-slate-900 truncate uppercase tracking-tighter">{bird.name}</h4>
                      <p className="text-[10px] font-black text-accent uppercase tracking-widest">{bird.ringId}</p>
                   </div>
                   <div className="text-2xl">
                      {bird.gender === 'Jantan' ? '♂️' : bird.gender === 'Betina' ? '♀️' : '❓'}
                   </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                   <div className="text-[10px] font-bold text-slate-400">
                      {species?.name || 'N/A'}
                   </div>
                   <button 
                     onClick={() => setCardTarget(bird)}
                     className="h-10 px-6 rounded-xl bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest hover:bg-accent transition-all shadow-lg active:scale-95"
                   >
                     Cetak DNA-ID
                   </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {cardTarget && settings && (
        <DigitalCardGenerator 
          bird={cardTarget} 
          species={speciesList.find(s => s.id === cardTarget.speciesId)}
          settings={settings}
          onClose={() => setCardTarget(null)}
        />
      )}
    </div>
  );
};

export default IdentityManager;
