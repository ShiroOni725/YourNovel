import React, { useState } from 'react';
import { X, Sun, Moon, Download, Monitor, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
export default function SettingsModal({ isOpen, onClose, theme, onThemeToggle }) {
    const [isDownloading, setIsDownloading] = useState(false);
    const downloadApp = async () => {
        if (isDownloading)
            return;
        setIsDownloading(true);
        try {
            // Prefer backend endpoint when available (local/dev server).
            // Fall back to static ZIP for static hosts such as Netlify.
            let response = await fetch('/api/download-app');
            if (!response.ok) {
                response = await fetch('/downloads/NovelKita.zip');
            }
            if (!response.ok)
                throw new Error('Download source is not available.');
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = downloadUrl;
            anchor.download = 'NovelKita.zip';
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            window.URL.revokeObjectURL(downloadUrl);
        }
        catch (error) {
            console.error('Download failed:', error);
            window.alert('Gagal mengunduh aplikasi. Coba deploy ulang agar file ZIP ikut ter-generate di Netlify.');
        }
        finally {
            setIsDownloading(false);
        }
    };
    if (!isOpen)
        return null;
    return (<div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[2.5rem] w-full max-w-md shadow-2xl relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -ml-12 -mb-12"></div>

        <div className="p-8 relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">Pengaturan</h2>
            <button onClick={onClose} className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-full transition-all">
              <X size={24}/>
            </button>
          </div>

          <div className="space-y-6">
            {/* Theme Section */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Tampilan</label>
              <button onClick={onThemeToggle} className="w-full flex items-center justify-between p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl hover:border-primary transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                    {theme === 'light' ? <Moon size={20}/> : <Sun size={20}/>}
                  </div>
                  <span className="font-bold text-[var(--text-primary)]">Mode {theme === 'light' ? 'Gelap' : 'Terang'}</span>
                </div>
                <div className={`w-12 h-6 rounded-full relative transition-all duration-500 ${theme === 'dark' ? 'bg-primary' : 'bg-gray-300'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-500 ${theme === 'dark' ? 'left-7' : 'left-1'}`}></div>
                </div>
              </button>
            </div>

            {/* Download Section */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Aplikasi</label>
              <button onClick={downloadApp} disabled={isDownloading} className="w-full flex items-center gap-4 p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl hover:border-primary transition-all group disabled:opacity-60 disabled:cursor-not-allowed">
                <div className="w-10 h-10 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-all">
                  <Download size={20}/>
                </div>
                <div className="text-left">
                  <span className="block font-bold text-[var(--text-primary)]">{isDownloading ? 'Mengunduh...' : 'Unduh NovelKita'}</span>
                  <span className="block text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                    {isDownloading ? 'Sedang menyiapkan ZIP' : 'Simpan seluruh kode sebagai ZIP'}
                  </span>
                </div>
              </button>
            </div>

            {/* Other Mock Options */}
            <div className="pt-4 space-y-2 border-t border-[var(--border)]">
              <SettingsItem icon={<Monitor size={18}/>} label="Preferensi Perangkat"/>
              <SettingsItem icon={<ShieldCheck size={18}/>} label="Privasi & Keamanan"/>
              <SettingsItem icon={<HelpCircle size={18}/>} label="Pusat Bantuan"/>
            </div>
          </div>
        </div>
      </motion.div>
    </div>);
}
function SettingsItem({ icon, label }) {
    return (<button className="w-full flex items-center gap-4 p-3 text-[var(--text-secondary)] hover:text-primary hover:bg-primary/5 rounded-xl transition-all">
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </button>);
}
