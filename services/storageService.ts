
import { AppState, Cage, Bird, Species, BreedingCycle, Egg, AppSettings, Gender } from '../types';

const STORAGE_KEY = 'avigen_prestige_v1'; 

const initialSettings: AppSettings = {
  notificationsEnabled: true,
  soundEnabled: true,
  breederName: 'MASTER ELITE',
  breederPhone: '+62',
  isPremium: true,
  theme: 'emerald_elite',
  language: 'id'
};

const getEmptyState = (): AppState => ({
  species: [],
  birds: [],
  cages: [],
  cycles: [],
  eggs: [],
  media: [],
  settings: initialSettings
});

export const storageService = {
  initStorage: (): AppState => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const empty = getEmptyState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
        return empty;
      }
      return storageService.getData();
    } catch (e) {
      return getEmptyState();
    }
  },

  getData: (): AppState => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getEmptyState();
      const parsed = JSON.parse(raw);
      return {
        species: Array.isArray(parsed.species) ? parsed.species : [],
        birds: Array.isArray(parsed.birds) ? parsed.birds : [],
        cages: Array.isArray(parsed.cages) ? parsed.cages : [],
        cycles: Array.isArray(parsed.cycles) ? parsed.cycles : [],
        eggs: Array.isArray(parsed.eggs) ? parsed.eggs : [],
        media: Array.isArray(parsed.media) ? parsed.media : [],
        settings: { ...initialSettings, ...(parsed.settings || {}) }
      };
    } catch (e) {
      return getEmptyState();
    }
  },

  saveData: (data: AppState): boolean => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('tetasq_global_sync'));
      return true;
    } catch (e) {
      console.error("⚠️ Penyimpanan Penuh. Mohon ekspor data dan bersihkan log lama.", e);
      return false;
    }
  },

  compressImage: (base64: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } else resolve(base64);
      };
      img.onerror = () => resolve(base64);
    });
  },

  resetData: () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('tetasq_hard_reset'));
  },

  getBirdById: (id: string) => storageService.getData().birds.find(b => b.id === id || b.ringId === id),
  getBirds: () => storageService.getData().birds,
  getCages: () => storageService.getData().cages,
  getAllSpecies: () => storageService.getData().species,
  getSettings: () => storageService.getData().settings,
  
  updateSettings: (s: Partial<AppSettings>) => {
    const d = storageService.getData();
    d.settings = { ...d.settings, ...s };
    storageService.saveData(d);
  },

  addBird: async (b: Bird): Promise<boolean> => {
    const d = storageService.getData();
    let img = b.imageUrl;
    if (img && img.length > 100000) img = await storageService.compressImage(img);
    d.birds.unshift({...b, id: b.id || `bird_${Date.now()}`, imageUrl: img});
    return storageService.saveData(d);
  },

  updateBird: async (uB: Bird): Promise<boolean> => {
    const d = storageService.getData();
    let img = uB.imageUrl;
    if (img && img.length > 100000) img = await storageService.compressImage(img);
    d.birds = d.birds.map(b => b.id === uB.id ? { ...uB, imageUrl: img } : b);
    return storageService.saveData(d);
  },

  deleteBird: (id: string) => {
    const d = storageService.getData();
    d.birds = d.birds.filter(b => b.id !== id);
    storageService.saveData(d);
  },

  getBirdsBySpeciesAndGender: (speciesId: string, gender: Gender) => {
    return storageService.getData().birds.filter(b => b.speciesId === speciesId && b.gender === gender);
  },

  addSpecies: async (s: Species): Promise<boolean> => {
    const d = storageService.getData();
    d.species.unshift({...s, id: s.id || `species_${Date.now()}`});
    return storageService.saveData(d);
  },

  updateSpecies: async (s: Species): Promise<boolean> => {
    const d = storageService.getData();
    d.species = d.species.map(spec => spec.id === s.id ? s : spec);
    return storageService.saveData(d);
  },

  forceDeleteSpecies: (id: string) => {
    const d = storageService.getData();
    d.species = d.species.filter(s => s.id !== id);
    storageService.saveData(d);
  },

  addCage: (c: Cage): boolean => {
    const d = storageService.getData();
    d.cages.unshift(c);
    return storageService.saveData(d);
  },

  deleteCage: (id: string) => {
    const d = storageService.getData();
    d.cages = d.cages.filter(c => c.id !== id);
    storageService.saveData(d);
  },

  getCageById: (id: string) => storageService.getData().cages.find(c => c.id === id),

  addCycle: (c: BreedingCycle): boolean => {
    const d = storageService.getData();
    d.cycles.unshift(c);
    return storageService.saveData(d);
  },

  getActiveCycleByCage: (cageId: string) => {
    const d = storageService.getData();
    return d.cycles.find(c => c.cageId === cageId && !['Selesai', 'Gagal'].includes(c.status));
  },

  addEgg: (e: Egg): boolean => {
    const d = storageService.getData();
    d.eggs.unshift(e);
    return storageService.saveData(d);
  },

  updateEgg: (uE: Egg): boolean => {
    const d = storageService.getData();
    d.eggs = d.eggs.map(e => e.id === uE.id ? uE : e);
    return storageService.saveData(d);
  },

  getEggsByCycle: (cycleId: string) => {
    return storageService.getData().eggs.filter(e => e.cycleId === cycleId);
  },

  calculateHatchDate: (layDate: string, hatchPeriod: number): string => {
    const date = new Date(layDate);
    date.setDate(date.getDate() + hatchPeriod);
    return date.toISOString().split('T')[0];
  },

  getBreedingStats: () => {
    const d = storageService.getData();
    const eggs = d.eggs || [];
    const hatch = eggs.filter(e => e.status === 'Menetas').length;
    return { 
      totalEggs: eggs.length, 
      totalHatches: hatch, 
      hatchability: eggs.length > 0 ? Math.round((hatch/eggs.length)*100) : 0 
    };
  }
};
