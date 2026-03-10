
import { AppState } from '../types';
import { storageService } from './storageService';

export const backupService = {
  /**
   * Mengunduh seluruh database aplikasi sebagai file JSON
   */
  exportToJSON: () => {
    const data = storageService.getData();
    const fileName = `TetasQ_Backup_${new Date().toISOString().split('T')[0]}.json`;
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Update metadata backup terakhir
    storageService.updateSettings({
      ...data.settings,
      lastBackupDate: new Date().toLocaleString('id-ID')
    });
  },

  /**
   * Mengimpor data dari file JSON yang diupload
   */
  importFromJSON: (file: File): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsedData = JSON.parse(content) as AppState;
          
          // Validasi sederhana struktur data
          if (parsedData.birds && parsedData.settings && parsedData.cages) {
            storageService.saveData(parsedData);
            resolve(true);
          } else {
            throw new Error("Format file backup tidak valid.");
          }
        } catch (err) {
          console.error("Import Error:", err);
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Gagal membaca file."));
      reader.readAsText(file);
    });
  }
};
