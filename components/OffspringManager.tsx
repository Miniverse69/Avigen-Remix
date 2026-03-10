
import React, { useState, useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';
import { Bird, Species, Cage, AppSettings } from '../types';
import DigitalCardGenerator from './DigitalCardGenerator';
import { t } from '../services/i18n';

const OffspringManager: React.FC = () => {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [filteredBirds, setFilteredBirds] = useState<Bird[]>([]);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [cages, setCages] = useState<Cage[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBird, setEditingBird] = useState<Bird | null>(null);
  const [cardTarget, setCardTarget] = useState<Bird | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('Semua');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Bird>>({
    ringId: '',
    speciesId: '',
    name: '',
    gender: 'Unknown',
    birthDate: '',
    traits: '',
    currentCageId: '',
    status: 'Aktif',
    imageUrl: '',
    fatherId: '',
    motherId: ''
  });

  const refreshData = () => {
    const data = storageService.getData();
    setBirds(data.birds || []);
    setSpeciesList(data.species || []);
    setCages(data.cages || []);
    setSettings(data.settings);
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('tetasq_global_sync', refreshData);
    return () => window.removeEventListener('tetasq_global_sync', refreshData);
  }, []);

  useEffect(() => {
    if (filterStatus === 'Semua') setFilteredBirds(birds);
    else setFilteredBirds(birds.filter(b => b.status === filterStatus));
  }, [filterStatus, birds]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, imageUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.ringId || !formData.speciesId) return;

    if (editingBird) {
      await storageService.updateBird({ ...editingBird, ...formData } as Bird);
    } else {
      const newBird: Bird = {
        id: Date.now().toString(),
        ...formData,
        ringId: formData.ringId!.toUpperCase(),
        speciesId: formData.speciesId!,
        name: formData.name || `Asset ${formData.ringId}`,
        gender: formData.gender as any || 'Unknown',
        status: (formData.status as any) || 'Aktif'
      } as Bird;
      await storageService.addBird(newBird);
    }

    setFormData({ ringId: '', speciesId: '', name: '', gender: 'Unknown', birthDate: '', traits: '', currentCageId: '', imageUrl: '', fatherId: '', motherId: '' });
    setShowForm(false);
    setEditingBird(null);
    refreshData();
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-32">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-2">
          <p className="text-[10px] font-black text-accent uppercase tracking-[0.5em] ml-1">Repositori Arsip</p>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter italic uppercase">{t('genetic_vault')}</h2>
          <p className="text-slate-400 text-sm font-medium">Terdaftar {birds.length} aset dengan integritas silsilah terjamin.</p>
        </div>
        
        <div className="flex gap-4">
           {!showForm && (
             <div className="hidden md:flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                {['Semua', 'Aktif', 'Terjual', 'Mati'].map(s => (
                  <button 
                    key={s} 
                    onClick={() => setFilterStatus(s)} 
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      filterStatus === s ? 'bg-white shadow-md text-slate-900' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {s}
                  </button>
                ))}
             </div>
           )}
           <button 
             onClick={() => { setShowForm(!showForm); if(!showForm) setEditingBird(null); }}
             className={`h-16 px-10 rounded-[1.8rem] font-black text-xs uppercase tracking-widest shadow-2xl transition-all active:scale-95 ${
               showForm ? 'bg-slate-200 text-slate-700' : 'bg-slate-900 text-white hover:bg-accent'
             }`}
           >
             {showForm ? t('cancel') : `+ ${t('add_new')}`}
           </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] space-y-12 animate-in zoom-in-95 duration-500">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
              
              <div className="lg:col-span-4 space-y-8">
                 <div onClick={() => fileInputRef.current?.click()} className="aspect-[4/5] w-full rounded-[3.5rem] bg-slate-50 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-accent hover:bg-accent-glow transition-all overflow-hidden group shadow-inner">
                    {formData.imageUrl ? (
                      <img src={formData.imageUrl} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center space-y-4 opacity-20 group-hover:opacity-100 transition-opacity">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">{t('photo_intake')}</p>
                      </div>
                    )}
                 </div>
                 <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
                 
                 <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white space-y-6">
                    <p className="text-[10px] font-black uppercase tracking-widest text-accent">{t('ancestry')}</p>
                    <div className="space-y-4">
                       <select value={formData.fatherId} onChange={e => setFormData({...formData, fatherId: e.target.value})} className="w-full bg-white/10 border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold outline-none focus:border-accent">
                          <option value="">{t('sire').toUpperCase()} ({t('male').toUpperCase()})</option>
                          {birds.filter(b => b.gender === 'Jantan').map(b => <option key={b.id} value={b.id} className="text-slate-900">{b.name} [{b.ringId}]</option>)}
                       </select>
                       <select value={formData.motherId} onChange={e => setFormData({...formData, motherId: e.target.value})} className="w-full bg-white/10 border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold outline-none focus:border-accent">
                          <option value="">{t('dam').toUpperCase()} ({t('female').toUpperCase()})</option>
                          {birds.filter(b => b.gender === 'Betina').map(b => <option key={b.id} value={b.id} className="text-slate-900">{b.name} [{b.ringId}]</option>)}
                       </select>
                    </div>
                 </div>
              </div>

              <div className="lg:col-span-8 space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t('name')}</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full h-16 px-8 rounded-2xl bg-slate-50 border border-slate-200 font-black text-slate-900 outline-none focus:border-accent" placeholder="MISAL: TITANIC REBORN" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t('ring_id')}</label>
                      <input required value={formData.ringId} onChange={e => setFormData({...formData, ringId: e.target.value})} className="w-full h-16 px-8 rounded-2xl bg-slate-50 border border-slate-200 font-black text-slate-900 outline-none uppercase focus:border-accent" placeholder="AV-2025-001" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t('species')}</label>
                      <select required value={formData.speciesId} onChange={e => setFormData({...formData, speciesId: e.target.value})} className="w-full h-16 px-8 rounded-2xl bg-slate-50 border border-slate-200 font-black text-slate-900 outline-none focus:border-accent">
                        <option value="">PILIH JENIS</option>
                        {speciesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t('gender')}</label>
                      <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})} className="w-full h-16 px-8 rounded-2xl bg-slate-50 border border-slate-200 font-black text-slate-900 outline-none focus:border-accent">
                        <option value="Unknown">{t('unknown').toUpperCase()}</option>
                        <option value="Jantan">{t('male').toUpperCase()} ♂</option>
                        <option value="Betina">{t('female').toUpperCase()} ♀</option>
                      </select>
                    </div>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{t('traits')}</label>
                    <textarea value={formData.traits} onChange={e => setFormData({...formData, traits: e.target.value})} className="w-full h-40 px-8 py-6 rounded-3xl bg-slate-50 border border-slate-200 font-medium text-slate-600 outline-none focus:border-accent resize-none" placeholder="Deskripsikan karakteristik unik, mutasi warna, atau prestasi indukan..."></textarea>
                 </div>

                 <div className="flex justify-end pt-6">
                    <button type="submit" className="w-full md:w-auto px-20 h-20 bg-accent text-white rounded-[2.2rem] font-black text-sm uppercase tracking-[0.3em] shadow-2xl hover:brightness-110 transition-all active:scale-95">
                       {editingBird ? t('save') : 'Daftarkan Aset'}
                    </button>
                 </div>
              </div>
           </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredBirds.map(bird => (
          <div key={bird.id} className="bg-white rounded-[3.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-700 group flex flex-col">
             <div className="aspect-[4/5] relative overflow-hidden bg-slate-950">
                {bird.imageUrl ? (
                  <img src={bird.imageUrl} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-125" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center opacity-10 font-black text-9xl text-white italic">A</div>
                )}
                
                <div className="absolute top-6 left-6 right-6 flex justify-between">
                   <span className="px-4 py-2 bg-black/40 backdrop-blur-xl rounded-xl text-[9px] font-black text-white uppercase tracking-widest border border-white/10">{bird.status}</span>
                   <button onClick={() => { setEditingBird(bird); setFormData(bird); setShowForm(true); window.scrollTo(0,0); }} className="h-10 w-10 bg-white/20 backdrop-blur-xl rounded-xl text-white flex items-center justify-center hover:bg-white hover:text-slate-900 transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                   </button>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                   <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-[2rem] border border-white/10">
                      <h4 className="text-lg font-black text-white truncate">{bird.name}</h4>
                      <p className="text-[10px] font-black text-accent tracking-widest uppercase mt-1">{bird.ringId}</p>
                   </div>
                </div>
             </div>
             
             <div className="p-8 space-y-4">
                <button 
                  onClick={() => setCardTarget(bird)}
                  className="w-full h-14 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-accent transition-all active:scale-95 shadow-lg"
                >
                  CETAK {t('identity')}
                </button>
             </div>
          </div>
        ))}
      </div>

      {cardTarget && settings && (
        <DigitalCardGenerator bird={cardTarget} species={speciesList.find(s => s.id === cardTarget.speciesId)} settings={settings} onClose={() => setCardTarget(null)} />
      )}
    </div>
  );
};

export default OffspringManager;
