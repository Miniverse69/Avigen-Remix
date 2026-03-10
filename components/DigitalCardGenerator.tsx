
import React, { useRef, useState, useEffect } from 'react';
import { Bird, Species, AppSettings, AppTheme } from '../types';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { t } from '../services/i18n';

interface DigitalCardGeneratorProps {
  bird: Bird;
  species?: Species;
  settings: AppSettings;
  onClose: () => void;
}

const DigitalCardGenerator: React.FC<DigitalCardGeneratorProps> = ({ bird, species, settings, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [renderStatus, setRenderStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const getThemeColors = (theme: AppTheme) => {
    switch (theme) {
      case 'imperial_ruby':
        return {
          primary: '#e11d48',
          secondary: '#9d174d',
          accent: '#fb7185',
          glow: 'rgba(225, 29, 72, 0.2)',
          bgDark: '#4c0519',
        };
      case 'majestic_midnight':
        return {
          primary: '#f59e0b',
          secondary: '#b45309',
          accent: '#fbbf24',
          glow: 'rgba(245, 158, 11, 0.2)',
          bgDark: '#451a03',
        };
      case 'emerald_elite':
      default:
        return {
          primary: '#10b981',
          secondary: '#065f46',
          accent: '#34d399',
          glow: 'rgba(16, 185, 129, 0.2)',
          bgDark: '#064e3b',
        };
    }
  };

  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return 'N/A';
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} HARI`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} BULAN`;
    return `${(diffDays / 365).toFixed(1)} TAHUN`;
  };

  const getParentName = (id?: string) => {
    if (!id) return 'SILSILAH TIDAK TERLACAK';
    const parent = storageService.getBirds().find(b => b.id === id || b.ringId === id);
    return parent ? `${parent.name} [${parent.ringId}]` : id;
  };

  const renderCanvas = async (): Promise<string | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const colors = getThemeColors(settings.theme);
    const width = 1200;
    const height = 750;
    canvas.width = width;
    canvas.height = height;

    const loadImageWithTimeout = (src: string): Promise<HTMLImageElement | null> => {
      return new Promise((resolve) => {
        const img = new Image();
        const timeout = setTimeout(() => resolve(null), 5000);
        img.crossOrigin = 'anonymous';
        img.onload = () => { clearTimeout(timeout); resolve(img); };
        img.onerror = () => { clearTimeout(timeout); resolve(null); };
        img.src = src;
      });
    };

    try {
      const bgGrad = ctx.createRadialGradient(width * 0.8, height * 0.2, 0, width * 0.8, height * 0.2, 1000);
      bgGrad.addColorStop(0, colors.bgDark); 
      bgGrad.addColorStop(0.5, '#020617');
      bgGrad.addColorStop(1, '#000000');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const aura = ctx.createRadialGradient(width, 0, 100, width, 0, 600);
      aura.addColorStop(0, colors.glow);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      const m = 45;
      const cW = width - (m * 2);
      const cH = height - (m * 2);
      const r = 70;

      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 50;
      ctx.shadowOffsetY = 20;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.beginPath();
      ctx.roundRect(m, m, cW, cH, r);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 6;
      ctx.stroke();

      const pX = 90;
      const pY = 90;
      const pW = 420;
      const pH = 570;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pX, pY, pW, pH, 50);
      ctx.clip();

      const birdImg = bird.imageUrl ? await loadImageWithTimeout(bird.imageUrl) : null;
      if (birdImg) {
        const scale = Math.max(pW / birdImg.width, pH / birdImg.height);
        const x = pX + (pW - birdImg.width * scale) / 2;
        const y = pY + (pH - birdImg.height * scale) / 2;
        ctx.drawImage(birdImg, x, y, birdImg.width * scale, birdImg.height * scale);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(pX, pY, pW, pH);
      }
      ctx.restore();

      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.roundRect(pX + 30, pY + pH - 30, pW - 60, 70, 20);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '900 34px sans-serif';
      ctx.fillText(bird.ringId.toUpperCase(), pX + pW/2, pY + pH + 15);

      ctx.textAlign = 'left';
      ctx.fillStyle = colors.primary;
      ctx.font = '900 62px sans-serif';
      ctx.fillText(settings.breederName.toUpperCase(), 560, 150);

      const drawInfo = (label: string, value: string, x: number, y: number, color = '#ffffff') => {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = '900 12px sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = color;
        ctx.font = '900 42px sans-serif';
        ctx.fillText(value.toUpperCase(), x, y + 50);
      };

      drawInfo('JENIS BURUNG', species?.name || 'GENERIC', 560, 270);
      drawInfo('KELAMIN', bird.gender === 'Jantan' ? 'JANTAN' : bird.gender === 'Betina' ? 'BETINA' : 'N/A', 890, 270, bird.gender === 'Jantan' ? '#60a5fa' : '#fb7185');
      drawInfo('TGL MENETAS', bird.birthDate || 'N/A', 560, 400);
      drawInfo('UMUR ASET', calculateAge(bird.birthDate), 890, 400);

      const boxY = 510;
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.beginPath();
      ctx.roundRect(560, boxY, 550, 150, 35);
      ctx.fill();
      
      ctx.fillStyle = colors.accent;
      ctx.font = '900 11px sans-serif';
      ctx.fillText('ARSIP SILSILAH RESMI (LINEAGE)', 595, boxY + 40);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 24px sans-serif';
      ctx.fillText(`JANTAN: ${getParentName(bird.fatherId)}`, 595, boxY + 85);
      ctx.fillText(`BETINA: ${getParentName(bird.motherId)}`, 595, boxY + 125);

      const url = canvas.toDataURL('image/jpeg', 1.0);
      setPreviewUrl(url);
      setRenderStatus('ready');
      return url;
    } catch (err) {
      console.error(err);
      setRenderStatus('error');
      return null;
    }
  };

  const handleAction = async (type: 'download' | 'whatsapp') => {
    setIsGenerating(true);
    let dataUrl = previewUrl;
    if (!dataUrl) dataUrl = await renderCanvas();
    
    if (!dataUrl) {
      notificationService.toast("Gagal memproses gambar.", "error");
      setIsGenerating(false);
      return;
    }

    if (type === 'download') {
      const link = document.createElement('a');
      link.download = `AVIGEN_${bird.ringId}.jpg`;
      link.href = dataUrl;
      link.click();
    } else {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `CERT_${bird.ringId}.jpg`, { type: 'image/jpeg' });
        
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `Avigen ID: ${bird.name}`,
            text: `DNA-ID Certificate dari ${settings.breederName}.`,
          });
        } else {
          const link = document.createElement('a');
          link.download = `CERT_${bird.ringId}.jpg`;
          link.href = dataUrl;
          link.click();
          notificationService.toast("Gambar tersimpan. Silakan bagikan manual dari galeri.", "success");
        }
      } catch (e) {
        console.error("Gagal berbagi", e);
      }
    }
    setIsGenerating(false);
  };

  useEffect(() => {
    renderCanvas();
  }, [bird, species, settings.theme]);

  const currentColors = getThemeColors(settings.theme);

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-950 flex items-center justify-center p-4 md:p-10 overflow-y-auto">
      <div className="bg-[#020617] border border-white/10 w-full max-w-6xl rounded-[4rem] overflow-hidden shadow-[0_0_120px_rgba(255,255,255,0.05)] flex flex-col md:flex-row min-h-[650px] animate-in zoom-in-95 duration-700">
        
        <div className="flex-1 p-12 flex flex-col items-center justify-center relative">
           <div className="absolute inset-0 opacity-10 blur-[100px] rounded-full animate-pulse" style={{ backgroundColor: currentColors.primary }}></div>
           
           {renderStatus === 'ready' && previewUrl ? (
             <div className="relative group">
                <div className="absolute -inset-4 blur-3xl opacity-20 group-hover:opacity-50 transition-all duration-1000" style={{ backgroundColor: currentColors.primary }}></div>
                <img src={previewUrl} className="w-full h-auto rounded-[2.5rem] shadow-[0_60px_100px_-30px_rgba(0,0,0,1)] border border-white/20 relative z-10 transition-transform duration-700 group-hover:scale-[1.02]" alt="AVIGEN DNA-ID" />
             </div>
           ) : renderStatus === 'error' ? (
             <div className="text-center p-10 bg-rose-500/10 rounded-[3rem] border border-rose-500/20">
                <p className="text-rose-500 font-black text-xs uppercase tracking-widest mb-4">Mesin Render Gagal</p>
                <button onClick={() => renderCanvas()} className="px-6 py-3 bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20">Coba Lagi</button>
             </div>
           ) : (
             <div className="flex flex-col items-center gap-10">
                <div className="relative w-32 h-32">
                   <div className="absolute inset-0 border-[6px] border-white/5 rounded-full animate-spin" style={{ borderTopColor: currentColors.primary }}></div>
                </div>
                <div className="text-center space-y-4">
                  <h4 className="text-white font-black text-xs uppercase tracking-[0.8em] animate-pulse">Menyelaraskan Visual</h4>
                  <p className="text-slate-500 text-[8px] font-bold uppercase tracking-widest italic">Menerapkan Palet {settings.theme.replace('_', ' ')}...</p>
                </div>
             </div>
           )}
        </div>

        <div className="w-full md:w-[480px] p-16 md:p-20 flex flex-col justify-center bg-[#010413] border-l border-white/5">
          <div className="space-y-10">
            <div className="flex items-center gap-4">
              <div className="h-1 w-12 rounded-full" style={{ backgroundColor: currentColors.primary }}></div>
              <span className="text-[10px] font-black uppercase tracking-[0.5em]" style={{ color: currentColors.primary }}>Sistem Prestige</span>
            </div>
            
            <div>
              <h3 className="text-7xl font-black text-white tracking-tighter leading-none italic">
                {t('identity')} <br/><span style={{ color: currentColors.primary }}>Digital</span>
              </h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] mt-8 opacity-60">Sertifikasi High-Fidelity</p>
            </div>
            
            <div className="p-10 bg-white/[0.03] rounded-[2.5rem] border border-white/5 shadow-inner">
              <p className="text-slate-400 text-sm font-medium leading-relaxed italic">"Kartu ini dicetak dinamis sesuai silsilah resmi di dalam database aman AVIGEN."</p>
            </div>
          </div>

          <div className="mt-20 space-y-6">
             <button 
               disabled={isGenerating || renderStatus !== 'ready'}
               onClick={() => handleAction('whatsapp')}
               className="group w-full h-24 bg-[#25D366] text-white rounded-[2.8rem] font-black text-xs uppercase tracking-[0.4em] flex items-center justify-center gap-6 shadow-[0_40px_80px_-20px_rgba(37,211,102,0.5)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-20"
             >
                <div className="bg-white/20 p-3.5 rounded-2xl group-hover:rotate-12 transition-transform">
                  <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                </div>
                Bagikan ke Kolektor
             </button>
             
             <button 
               disabled={isGenerating || renderStatus !== 'ready'}
               onClick={() => handleAction('download')}
               className="w-full h-20 bg-white/5 text-slate-400 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-4 hover:bg-white hover:text-black transition-all active:scale-95 disabled:opacity-20 border border-white/5"
             >
                Unduh Kualitas HD (JPG)
             </button>
          </div>

          <button 
            onClick={onClose}
            className="w-full py-10 text-slate-700 font-black text-[10px] uppercase tracking-[1em] hover:text-rose-500 transition-colors mt-8"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default DigitalCardGenerator;
