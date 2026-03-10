
import { storageService } from './storageService';

const ISLAMIC_CHIME_URL = 'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3';

export const notificationService = {
  requestPermission: async () => {
    if (!('Notification' in window)) return false;
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (e) {
      return false;
    }
  },

  playSound: () => {
    const audio = new Audio(ISLAMIC_CHIME_URL);
    audio.play().catch(e => console.error("Gagal memutar suara notifikasi:", e));
  },

  toast: (message: string, type: 'info' | 'error' | 'success' = 'info') => {
    window.dispatchEvent(new CustomEvent('avigen_toast', { 
      detail: { message, type } 
    }));
  },

  notifyHatch: (count: number) => {
    const settings = storageService.getSettings();
    if (!settings || !settings.notificationsEnabled) return;

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('AVIGEN Alert', {
        body: `Alhamdulillah, ada ${count} unit baru yang hari ini jadwalnya menetas!`,
        icon: '/favicon.ico'
      });
      
      if (settings.soundEnabled) {
        notificationService.playSound();
      }
    }
  },

  checkDailyHatch: () => {
    try {
      const data = storageService.getData();
      const settings = data.settings;
      const today = new Date().toISOString().split('T')[0];

      if (!settings || settings.lastHatchAlertDate === today) return;

      // Filter yang sangat aman dengan pengecekan null
      const eggs = Array.isArray(data.eggs) ? data.eggs : [];
      const hatchingToday = eggs.filter(e => 
        e && e.expectedHatchDate === today && 
        (e.status === 'Isi' || e.status === 'Menetas')
      );

      if (hatchingToday.length > 0) {
        notificationService.notifyHatch(hatchingToday.length);
        storageService.updateSettings({ ...settings, lastHatchAlertDate: today });
        // Trigger global sync agar UI terupdate
        window.dispatchEvent(new CustomEvent('tetasq_global_sync'));
      }
    } catch (err) {
      console.error("Daily Hatch Check Failed", err);
    }
  }
};
