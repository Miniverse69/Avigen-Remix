
export type Gender = 'Jantan' | 'Betina' | 'Unknown';
export type CycleStatus = 'Bertelur' | 'Mengeram' | 'Menetas' | 'Gagal' | 'Selesai';
export type EggStatus = 'Isi' | 'Zonk' | 'Menetas' | 'Pecah' | 'Gagal_Tetas';
export type AppLanguage = 'id' | 'en';

export type AppTheme = 
  | 'majestic_midnight' 
  | 'imperial_ruby' 
  | 'emerald_elite';

export interface AppSettings {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  lastHatchAlertDate?: string;
  breederName: string;
  breederPhone: string;
  breederLogo?: string;
  isPremium: boolean;
  lastBackupDate?: string;
  theme: AppTheme;
  language: AppLanguage;
}

export interface Species {
  id: string;
  name: string;
  hatchPeriod: number;
  groupId: string;
  imageUrl?: string;
}

export interface Bird {
  id: string;
  speciesId: string;
  ringId: string;
  name: string;
  gender: Gender;
  birthDate?: string;
  fatherId?: string;
  motherId?: string;
  status: 'Aktif' | 'Dijual' | 'Mati' | 'Hibah';
  imageUrl?: string;
  notes?: string;
  traits?: string;
  currentCageId?: string;
}

export interface Cage {
  id: string;
  speciesId: string;
  code: string;
  name: string;
  type: 'Soliter' | 'Koloni' | 'Ternak';
  currentMaleId?: string;
  currentFemaleId?: string;
  traits?: string;
  status?: string;
  expectedHatchDate?: string;
}

export interface BreedingCycle {
  id: string;
  cageId: string;
  maleId: string;
  femaleId: string;
  startDate: string;
  status: CycleStatus;
  totalEggs: number;
  totalHatches: number;
}

export interface Egg {
  id: string;
  cycleId: string;
  eggNumber: number;
  layDate: string;
  expectedHatchDate: string;
  actualHatchDate?: string;
  status: EggStatus;
}

export interface Media {
  id: string;
  entityType: 'Bird' | 'Cycle' | 'Egg';
  entityId: string;
  filePath: string;
  createdAt: string;
}

export interface AppState {
  species: Species[];
  birds: Bird[];
  cages: Cage[];
  cycles: BreedingCycle[];
  eggs: Egg[];
  media: Media[];
  settings: AppSettings;
}
