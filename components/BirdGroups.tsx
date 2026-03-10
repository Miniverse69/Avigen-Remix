
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Bird, Species } from '../types';

interface BirdGroup {
  id: string;
  title: string;
  count: number;
  imageUrl: string;
  color: string;
}

const BirdGroups: React.FC = () => {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setBirds(storageService.getBirds());
    setSpeciesList(storageService.getAllSpecies());
  };

  const getBirdsInGroup = (groupId: string) => {
    const speciesIdsInGroup = speciesList
      .filter(s => s.groupId === groupId)
      .map(s => s.id);
    return birds.filter(b => speciesIdsInGroup.includes(b.speciesId));
  };

  const groups: BirdGroup[] = [
    {
      id: 'kicau',
      title: 'Burung Kicau',
      count: getBirdsInGroup('kicau').length,
      imageUrl: 'https://images.unsplash.com/photo-1444464666168-49d633b867ad?auto=format&fit=crop&q=80&w=400',
      color: 'bg-emerald-500'
    },
    {
      id: 'paruh-bengkok',
      title: 'Paruh Bengkok',
      count: getBirdsInGroup('paruh-bengkok').length,
      imageUrl: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?auto=format&fit=crop&q=80&w=400',
      color: 'bg-amber-500'
    },
    {
      id: 'dara',
      title: 'Burung Dara',
      count: getBirdsInGroup('dara').length,
      imageUrl: 'https://images.unsplash.com/photo-1521651201144-634f700b36ef?auto=format&fit=crop&q=80&w=400',
      color: 'bg-blue-500'
    },
    {
      id: 'kecil',
      title: 'Burung Kecil',
      count: getBirdsInGroup('kecil').length,
      imageUrl: 'https://images.unsplash.com/photo-1555169062-013468b47731?auto=format&fit=crop&q=80&w=400',
      color: 'bg-purple-500'
    },
    {
      id: 'unggas',
      title: 'Unggas & Hias',
      count: getBirdsInGroup('unggas').length,
      imageUrl: 'https://images.unsplash.com/photo-1548366086-7f1b76105392?auto=format&fit=crop&q=80&w=400',
      color: 'bg-rose-500'
    }
  ];

  const renderGroupList = () => {
    if (!selectedGroupId) return null;
    const groupBirds = getBirdsInGroup(selectedGroupId);
    const groupTitle = groups.find(g => g.id === selectedGroupId)?.title;

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 className="text-2xl font-black text-slate-800">{groupTitle}</h3>
              <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Koleksi Indukan & Anakan ({groupBirds.length})</p>
            </div>
            <button 
              onClick={() => setSelectedGroupId(null)}
              className="h-12 w-12 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-rose-500 transition-all flex items-center justify-center shadow-sm"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30">
            {groupBirds.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <p className="text-slate-400 font-medium">Belum ada burung yang didaftarkan dalam kategori ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupBirds.map(bird => {
                  const species = speciesList.find(s => s.id === bird.speciesId);
                  return (
                    <div key={bird.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex flex-col gap-4">
                      <div className="flex gap-4 items-center">
                        <div className="h-16 w-16 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-50">
                          {bird.imageUrl ? (
                            <img src={bird.imageUrl} className="w-full h-full object-cover" alt={bird.name} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-200">
                               <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><circle cx="12" cy="12" r="5"/></svg>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-slate-800 truncate leading-tight">{bird.name}</h4>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{bird.ringId}</p>
                        </div>
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm ${bird.gender === 'Jantan' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                           {bird.gender === 'Jantan' ? '♂' : '♀'}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-50">
                         <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 uppercase tracking-widest">
                            {species?.name}
                         </span>
                         <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${
                            bird.status === 'Aktif' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                         }`}>
                            {bird.status}
                         </span>
                      </div>
                      
                      {bird.traits && (
                        <p className="text-[10px] text-slate-400 italic line-clamp-1">
                          "{bird.traits}"
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center px-2">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Katalog Burung</h2>
          <p className="text-slate-500 text-sm font-medium">Kelola silsilah dan profil koleksi per kategori.</p>
        </div>
        <div className="hidden sm:flex h-10 px-4 bg-emerald-50 text-emerald-600 rounded-xl items-center gap-2 border border-emerald-100">
           <span className="text-xs font-black uppercase tracking-widest">Total Koleksi: {birds.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
        {groups.map((group) => (
          <div 
            key={group.id}
            onClick={() => setSelectedGroupId(group.id)}
            className="group relative bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 cursor-pointer"
          >
            <div className="aspect-[4/5] relative">
              <img 
                src={group.imageUrl} 
                alt={group.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent"></div>
              
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-2xl text-[10px] font-black text-white border border-white/30 uppercase tracking-[0.15em]">
                {group.count} Burung
              </div>

              <div className="absolute bottom-8 left-8 right-8 space-y-2">
                <h3 className="text-xl font-black text-white leading-tight group-hover:text-emerald-400 transition-colors">{group.title}</h3>
                <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                  <span className="text-[10px] text-white font-black uppercase tracking-widest">Lihat Koleksi</span>
                  <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center text-white scale-0 group-hover:scale-100 transition-transform duration-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="aspect-[4/5] rounded-[2.5rem] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center gap-4 text-slate-300 hover:border-emerald-200 hover:text-emerald-500 hover:bg-emerald-50/20 transition-all cursor-pointer group">
          <div className="w-16 h-16 rounded-[2rem] bg-slate-50 flex items-center justify-center group-hover:bg-emerald-100 group-hover:rotate-90 transition-all duration-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className="text-xs font-black uppercase tracking-widest">Kategori Baru</span>
        </div>
      </div>

      {renderGroupList()}
    </div>
  );
};

export default BirdGroups;
