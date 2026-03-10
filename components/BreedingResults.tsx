
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Bird, Species } from '../types';

const BreedingResults: React.FC = () => {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [filteredBirds, setFilteredBirds] = useState<Bird[]>([]);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [stats, setStats] = useState({ totalEggs: 0, totalHatches: 0, hatchability: 0 });

  // Filter States
  const [filterGroup, setFilterGroup] = useState('all');
  const [filterSpecies, setFilterSpecies] = useState('all');
  const [filterAge, setFilterAge] = useState('all');

  const groups = [
    { id: 'dara', label: 'Burung Dara' },
    { id: 'kicau', label: 'Burung Kicau' },
    { id: 'paruh-bengkok', label: 'Paruh Bengkok' },
    { id: 'kecil', label: 'Burung Kecil' },
    { id: 'unggas', label: 'Unggas & Hias' },
  ];

  useEffect(() => {
    const allBirds = storageService.getBirds();
    setBirds(allBirds);
    setFilteredBirds(allBirds);
    setSpeciesList(storageService.getAllSpecies());
    setStats(storageService.getBreedingStats());
  }, []);

  useEffect(() => {
    let result = [...birds];

    // Filter by Group
    if (filterGroup !== 'all') {
      const speciesInGroup = speciesList.filter(s => s.groupId === filterGroup).map(s => s.id);
      result = result.filter(b => speciesInGroup.includes(b.speciesId));
    }

    // Filter by Species
    if (filterSpecies !== 'all') {
      result = result.filter(b => b.speciesId === filterSpecies);
    }

    // Filter by Age
    if (filterAge !== 'all') {
      const today = new Date();
      result = result.filter(b => {
        if (!b.birthDate) return false;
        const birth = new Date(b.birthDate);
        const diffDays = Math.ceil(Math.abs(today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
        
        if (filterAge === 'infant') return diffDays <= 30; // 0-1 Bln
        if (filterAge === 'young') return diffDays > 30 && diffDays <= 90; // 1-3 Bln
        if (filterAge === 'adult') return diffDays > 90; // > 3 Bln
        return true;
      });
    }

    setFilteredBirds(result);
  }, [filterGroup, filterSpecies, filterAge, birds, speciesList]);

  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return 'N/A';
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} Hr`;
    const months = Math.floor(diffDays / 30);
    return `${months} Bln`;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hasil Breeding</h2>
          <p className="text-slate-500 text-sm">Ringkasan produktivitas dan daftar anakan.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total:</span>
           <span className="text-lg font-black text-emerald-600">{filteredBirds.length}</span>
           <span className="text-xs font-bold text-slate-400">Ekor</span>
        </div>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl flex flex-col justify-between">
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-4">Total Telur</p>
            <div className="flex items-baseline gap-2">
               <span className="text-5xl font-black">{stats.totalEggs}</span>
               <span className="text-slate-500 font-bold uppercase text-xs">Butir</span>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-800">
               <p className="text-[10px] text-slate-500 font-bold">Terhitung dari semua siklus breeding yang tercatat.</p>
            </div>
         </div>
         
         <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-emerald-200 transition-all">
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-4">Total Menetas</p>
            <div className="flex items-baseline gap-2">
               <span className="text-5xl font-black text-slate-800 group-hover:text-emerald-600 transition-colors">{stats.totalHatches}</span>
               <span className="text-slate-400 font-bold uppercase text-xs">Ekor</span>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-50">
               <p className="text-[10px] text-slate-400 font-bold">Data anakan yang saat ini terdaftar di sistem.</p>
            </div>
         </div>

         <div className="bg-emerald-600 rounded-[2.5rem] p-8 text-white shadow-xl flex flex-col justify-between shadow-emerald-100">
            <p className="text-emerald-200 text-xs font-black uppercase tracking-widest mb-4">Daya Tetas (Fertility)</p>
            <div className="flex items-baseline gap-2">
               <span className="text-5xl font-black">{stats.hatchability}</span>
               <span className="text-emerald-300 font-black text-2xl">%</span>
            </div>
            <div className="mt-6 pt-6 border-t border-emerald-500/30">
               <div className="w-full bg-emerald-700/50 h-2 rounded-full overflow-hidden">
                  <div className="bg-white h-full" style={{ width: `${stats.hatchability}%` }}></div>
               </div>
            </div>
         </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-slate-400 mb-2">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
           <span className="text-xs font-black uppercase tracking-widest">Filter Lanjutan</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select 
            className="px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-700"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="all">Semua Kelompok</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>

          <select 
            className="px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-700"
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
          >
            <option value="all">Semua Jenis</option>
            {speciesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <select 
            className="px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-700"
            value={filterAge}
            onChange={(e) => setFilterAge(e.target.value)}
          >
            <option value="all">Semua Umur</option>
            <option value="infant">0 - 1 Bulan</option>
            <option value="young">1 - 3 Bulan</option>
            <option value="adult">&gt; 3 Bulan</option>
          </select>
        </div>
      </div>

      {/* Results Table / List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                     <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Info Anakan</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Jenis</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Kelamin</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Umur</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Kandang</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {filteredBirds.length === 0 ? (
                     <tr>
                        <td colSpan={6} className="px-8 py-20 text-center text-slate-400 font-medium italic">
                           Tidak ada data anakan yang sesuai dengan filter.
                        </td>
                     </tr>
                  ) : (
                     filteredBirds.map((bird) => {
                        const species = speciesList.find(s => s.id === bird.speciesId);
                        const cage = bird.currentCageId ? storageService.getCageById(bird.currentCageId) : null;
                        return (
                           <tr key={bird.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="px-8 py-5">
                                 <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0">
                                       {bird.imageUrl ? (
                                          <img src={bird.imageUrl} className="w-full h-full object-cover" alt={bird.name} />
                                       ) : (
                                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                                             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                          </div>
                                       )}
                                    </div>
                                    <div>
                                       <p className="font-black text-slate-800 leading-none mb-1">{bird.ringId}</p>
                                       <p className="text-xs text-slate-400 font-bold">{bird.name}</p>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-5">
                                 <span className="text-sm font-bold text-slate-600">{species?.name || '-'}</span>
                              </td>
                              <td className="px-6 py-5">
                                 <span className={`text-sm font-bold ${bird.gender === 'Jantan' ? 'text-blue-500' : bird.gender === 'Betina' ? 'text-rose-500' : 'text-slate-400'}`}>
                                    {bird.gender === 'Jantan' ? '♂️ Jantan' : bird.gender === 'Betina' ? '♀️ Betina' : '❓ Unknown'}
                                 </span>
                              </td>
                              <td className="px-6 py-5">
                                 <span className="text-sm font-black text-slate-700">{calculateAge(bird.birthDate)}</span>
                              </td>
                              <td className="px-6 py-5">
                                 <span className="text-sm font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-xl">
                                    {cage ? `KDG ${cage.code}` : '-'}
                                 </span>
                              </td>
                              <td className="px-6 py-5">
                                 <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                                    bird.status === 'Aktif' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                                 }`}>
                                    {bird.status}
                                 </span>
                              </td>
                           </tr>
                        );
                     })
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default BreedingResults;
