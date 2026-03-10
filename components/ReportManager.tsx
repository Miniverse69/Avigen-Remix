
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { Bird, Cage, BreedingCycle, Egg, Species, AppSettings } from '../types';

const ReportManager: React.FC = () => {
  const [reportType, setReportType] = useState<'offspring' | 'cage' | 'period'>('offspring');
  const [selectedCageId, setSelectedCageId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  const [data, setData] = useState<{
    birds: Bird[];
    cages: Cage[];
    cycles: BreedingCycle[];
    eggs: Egg[];
    species: Species[];
    settings: AppSettings;
  }>({
    birds: [],
    cages: [],
    cycles: [],
    eggs: [],
    species: [],
    settings: storageService.getSettings()
  });

  useEffect(() => {
    const appData = storageService.getData();
    setData({
      birds: appData.birds,
      cages: appData.cages,
      cycles: appData.cycles,
      eggs: appData.eggs,
      species: appData.species,
      settings: appData.settings
    });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const text = `TetasQ Report - ${reportType.toUpperCase()}\nPeternak: ${data.settings.breederName}\nTotal Data: ${getFilteredBirds().length} ekor.`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Laporan Breeding TetasQ',
          text: text,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Sharing failed", err);
      }
    } else {
      notificationService.toast("Sharing tidak didukung di browser ini. Gunakan fitur Print/PDF.", "info");
    }
  };

  const getFilteredBirds = () => {
    let result = data.birds;
    if (reportType === 'cage' && selectedCageId) {
      result = result.filter(b => b.currentCageId === selectedCageId);
    }
    if (reportType === 'period' && startDate && endDate) {
      result = result.filter(b => b.birthDate && b.birthDate >= startDate && b.birthDate <= endDate);
    }
    return result;
  };

  const getFilteredEggs = () => {
    let result = data.eggs;
    if (reportType === 'period' && startDate && endDate) {
      result = result.filter(e => e.layDate >= startDate && e.layDate <= endDate);
    }
    return result;
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Control Panel (Hidden on Print) */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Laporan & Cetak</h2>
            <p className="text-slate-500 text-sm">Generate dokumen profesional untuk arsip peternakan.</p>
          </div>
          <div className="flex gap-2">
             <button 
               onClick={handleShare}
               className="h-12 px-6 rounded-2xl bg-slate-100 text-slate-700 font-bold flex items-center gap-2 hover:bg-slate-200 transition-all"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
               Share
             </button>
             <button 
               onClick={handlePrint}
               className="h-12 px-6 rounded-2xl bg-emerald-600 text-white font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
               Cetak / PDF
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Jenis Laporan</label>
            <select 
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
            >
              <option value="offspring">Laporan Anakan</option>
              <option value="cage">Laporan Per Kandang</option>
              <option value="period">Laporan Per Periode</option>
            </select>
          </div>

          {reportType === 'cage' && (
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400">Pilih Kandang</label>
              <select 
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                value={selectedCageId}
                onChange={(e) => setSelectedCageId(e.target.value)}
              >
                <option value="">Semua Kandang</option>
                {data.cages.map(c => <option key={c.id} value={c.id}>NO {c.code} - {c.name}</option>)}
              </select>
            </div>
          )}

          {reportType === 'period' && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">Mulai</label>
                <input 
                  type="date"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">Sampai</label>
                <input 
                  type="date"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Report Preview / Print Area */}
      <div className="bg-white p-10 md:p-16 rounded-[2.5rem] border border-slate-100 shadow-xl print:shadow-none print:border-none print:p-0 min-h-[11in]">
        {/* Document Header */}
        <div className="flex justify-between items-start border-b-4 border-slate-900 pb-8 mb-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
              {data.settings.breederName.toUpperCase()}
            </h1>
            <div className="flex items-center gap-4 text-slate-500 font-bold">
               <span className="flex items-center gap-1">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                 {data.settings.breederPhone}
               </span>
               <span className="text-slate-300">|</span>
               <span>Official Breeding Record</span>
            </div>
          </div>
          {data.settings.breederLogo && (
            <img src={data.settings.breederLogo} className="h-20 w-20 object-contain rounded-2xl" alt="Logo" />
          )}
        </div>

        {/* Report Metadata */}
        <div className="grid grid-cols-2 gap-8 mb-10 bg-slate-50 p-6 rounded-3xl print:bg-transparent print:border print:border-slate-100">
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Jenis Laporan</p>
              <h3 className="text-xl font-bold text-slate-800">
                {reportType === 'offspring' ? 'Ringkasan Seluruh Anakan' : 
                 reportType === 'cage' ? 'Analisis Kandang Spesifik' : 'Aktivitas Periode'}
              </h3>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Tanggal Cetak</p>
              <h3 className="text-xl font-bold text-slate-800">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</h3>
           </div>
        </div>

        {/* Main Table */}
        <div className="space-y-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Ring ID</th>
                <th className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Species</th>
                <th className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Gender</th>
                <th className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Genetics</th>
                <th className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Hatch Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {getFilteredBirds().map(bird => (
                <tr key={bird.id}>
                  <td className="py-4 font-black text-slate-800">{bird.ringId}</td>
                  <td className="py-4 text-sm font-bold text-slate-600">{data.species.find(s => s.id === bird.speciesId)?.name}</td>
                  <td className="py-4 text-sm font-bold text-slate-500">{bird.gender}</td>
                  <td className="py-4 text-sm text-slate-400 italic">{bird.traits || '-'}</td>
                  <td className="py-4 text-sm font-bold text-slate-800 text-right">{bird.birthDate || '-'}</td>
                </tr>
              ))}
              {getFilteredBirds().length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-slate-400 italic font-medium">Tidak ada data untuk periode/filter ini.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="mt-16 pt-8 border-t border-slate-100 flex justify-between items-end">
           <div className="space-y-4">
              <div className="flex gap-10">
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Burung</p>
                    <p className="text-2xl font-black text-slate-800">{getFilteredBirds().length} Ekor</p>
                 </div>
                 {reportType === 'period' && (
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Telur Baru</p>
                      <p className="text-2xl font-black text-slate-800">{getFilteredEggs().length} Butir</p>
                   </div>
                 )}
              </div>
              <p className="text-[10px] text-slate-400 font-bold max-w-sm">Dokumen ini dihasilkan secara otomatis oleh sistem TetasQ Breeding Assistant. Seluruh data bersifat valid sesuai input pengguna.</p>
           </div>
           <div className="text-center w-48">
              <div className="h-20 border-b border-slate-200 mb-2"></div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-800">{data.settings.breederName}</p>
              <p className="text-[10px] text-slate-400 font-bold">Authorized Signatory</p>
           </div>
        </div>
      </div>
      
      <style>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          .print\\:shadow-none { shadow: none !important; }
          .print\\:border-none { border: none !important; }
          .print\\:p-0 { padding: 0 !important; }
          @page { margin: 1.5cm; }
        }
      `}</style>
    </div>
  );
};

export default ReportManager;
