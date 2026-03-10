
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { storageService } from '../services/storageService';
import { Species } from '../types';

const SpeciesManager: React.FC = () => {
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  
  const [modalType, setModalType] = useState<'delete' | 'reset' | null>(null);
  const [targetSpecies, setTargetSpecies] = useState<Species | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [name, setName] = useState('');
  const [hatch, setHatch] = useState(14);
  const [image, setImage] = useState('');
  const [groupId, setGroupId] = useState('kicau');

  const refresh = useCallback(() => {
    const data = storageService.getAllSpecies();
    setSpeciesList([...data]);
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('tetasq_global_sync', refresh);
    return () => window.removeEventListener('tetasq_global_sync', refresh);
  }, [refresh]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    const speciesData: Species = {
      id: editingId || '',
      name: name.trim().toUpperCase(),
      hatchPeriod: hatch,
      imageUrl: image,
      groupId: groupId
    };

    const success = editingId 
      ? await storageService.updateSpecies(speciesData)
      : await storageService.addSpecies(speciesData);

    if (success) {
      setFeedback("Data Berhasil Disimpan!");
      setShowForm(false);
      setEditingId(null);
      setName('');
      setImage('');
      refresh();
      setTimeout(() => setFeedback(null), 3000);
    }
    setIsSaving(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const openDeleteModal = (e: React.MouseEvent, species: Species) => {
    e.preventDefault();
    e.stopPropagation(); 
    setTargetSpecies(species);
    setModalType('delete');
  };

  const openResetModal = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setModalType('reset');
  };

  const executeDelete = () => {
    if (targetSpecies && !isExecutingAction) {
      setIsExecutingAction(true);
      storageService.forceDeleteSpecies(targetSpecies.id);
      refresh();
      setFeedback(`"${targetSpecies.name}" Berhasil Dihapus`);
      
      setTimeout(() => {
        closeModal();
        setIsExecutingAction(false);
        setFeedback(null);
      }, 1000);
    }
  };

  const executeReset = () => {
    if (!isExecutingAction) {
      setIsExecutingAction(true);
      setFeedback("Sedang Mereset Aplikasi...");
      setTimeout(() => {
        storageService.resetData();
      }, 800);
    }
  };

  const closeModal = () => {
    if (isExecutingAction) return; 
    setModalType(null);
    setTargetSpecies(null);
  };

  const handleEdit = (s: Species) => {
    if (!modalType) {
      setEditingId(s.id);
      setName(s.name);
      setHatch(s.hatchPeriod);
      setImage(s.imageUrl || '');
      setGroupId(s.groupId || 'kicau');
      setShowForm(true);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-32 relative">
      {modalType && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-900/95 backdrop-blur-2xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl space-y-8 text-center animate-in zoom-in-95 duration-300 relative">
            
            {isExecutingAction && (
               <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-[3rem] z-[1010] flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
               </div>
            )}

            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-2xl ${modalType === 'delete' ? 'bg-rose-50 text-rose-600' : 'bg-orange-50 text-orange-600'}`}>
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <div className="space-y-3">
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                {modalType === 'delete' ? 'Hapus Data' : 'Reset Total'}
              </h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                {modalType === 'delete' 
                  ? `Hapus "${targetSpecies?.name}"? Tindakan ini permanen.`
                  : 'Semua data akan dihapus permanen dari memori HP.'}
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <button 
                disabled={isExecutingAction}
                onClick={modalType === 'delete' ? executeDelete : executeReset}
                className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-white shadow-xl transition-all ${modalType === 'delete' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200' : 'bg-orange-600 hover:bg-orange-700 shadow-orange-200'}`}
              >
                {modalType === 'delete' ? 'Ya, Hapus' : 'Ya, Reset Sekarang'}
              </button>
              <button 
                disabled={isExecutingAction}
                onClick={closeModal}
                className="w-full py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors"
              >
                Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <p className="text-[10px] font-black text-accent uppercase tracking-[0.4em] ml-1">Configuration Master</p>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
            Master <span className="text-accent">Jenis Burung</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <button 
            type="button"
            onClick={openResetModal}
            className="h-14 px-8 rounded-2xl bg-rose-50 text-rose-600 font-black text-[9px] uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all border border-rose-100"
          >
            Reset Total
          </button>
          <button 
            type="button"
            onClick={() => { setShowForm(!showForm); setEditingId(null); setName(''); setImage(''); }}
            className={`h-14 px-10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl ${
              showForm ? 'bg-slate-200 text-slate-700' : 'bg-slate-900 text-white hover:bg-accent'
            }`}
          >
            {showForm ? 'Batal' : '+ Jenis Baru'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-slate-950 text-white px-10 py-5 rounded-full font-black text-[9px] uppercase tracking-widest shadow-2xl animate-in slide-in-from-top-4 duration-500 border border-white/10">
          {feedback}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-2xl space-y-10 animate-in zoom-in-95">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Nama Jenis</label>
                <input required placeholder="CONTOH: MURAI BATU" className="w-full px-8 py-5 rounded-[1.8rem] bg-slate-50 border border-slate-100 outline-none font-black text-slate-800 focus:border-accent transition-all" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Kategori</label>
                <select 
                  className="w-full px-8 py-5 rounded-[1.8rem] bg-slate-50 border border-slate-100 outline-none font-black text-slate-800 focus:border-accent transition-all appearance-none"
                  value={groupId}
                  onChange={e => setGroupId(e.target.value)}
                >
                  <option value="kicau">Burung Kicau</option>
                  <option value="paruh-bengkok">Paruh Bengkok</option>
                  <option value="dara">Burung Dara</option>
                  <option value="kecil">Burung Kecil</option>
                  <option value="unggas">Unggas & Hias</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Masa Tetas (Hari)</label>
                <input type="number" required className="w-full px-8 py-5 rounded-[1.8rem] bg-slate-50 border border-slate-100 outline-none font-black text-slate-800 focus:border-accent transition-all" value={hatch} onChange={e => setHatch(parseInt(e.target.value))} />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Foto Referensi</label>
              <div onClick={() => fileInputRef.current?.click()} className="h-56 w-full rounded-[2.2rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-accent hover:bg-accent-glow transition-all">
                {image ? <img src={image} className="w-full h-full object-cover" /> : <span className="text-slate-300 font-black text-[9px] uppercase tracking-widest">Klik Upload</span>}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={isSaving}
            className={`w-full py-6 rounded-[1.8rem] font-black text-xs uppercase tracking-widest shadow-xl transition-all ${
              isSaving ? 'bg-slate-300 text-slate-500 cursor-wait' : 'bg-accent text-white hover:brightness-110 shadow-accent-glow'
            }`}
          >
            {isSaving ? '⏳ Sedang Kompres & Simpan...' : 'Simpan Master'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {speciesList.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Belum Ada Data Master</div>
        ) : (
          speciesList.map((s) => (
            <div 
              key={s.id} 
              onClick={() => handleEdit(s)} 
              className={`bg-white p-5 rounded-[2.2rem] border border-slate-100 shadow-sm flex items-center gap-6 relative group hover:shadow-xl hover:border-accent transition-all cursor-pointer ${modalType ? 'pointer-events-none opacity-50' : ''}`}
            >
               <div className="h-24 w-24 rounded-[1.8rem] bg-slate-50 shrink-0 overflow-hidden border border-slate-100 shadow-inner">
                  {s.imageUrl ? <img src={s.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-200 font-black text-3xl uppercase">{s.name.charAt(0)}</div>}
               </div>
               <div className="flex-1 min-w-0">
                  <h4 className="text-lg font-black text-slate-900 uppercase truncate leading-tight tracking-tighter">{s.name}</h4>
                  <p className="text-[10px] font-black text-accent uppercase tracking-widest">{s.hatchPeriod} Hari Tetas</p>
               </div>
               <div className="flex gap-2">
                  <button 
                    onClick={(e) => openDeleteModal(e, s)}
                    className="h-14 w-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all border border-rose-100 z-[50] shadow-sm relative"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SpeciesManager;
