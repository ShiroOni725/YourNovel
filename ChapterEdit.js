import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { Save, ChevronLeft, Type, Sparkles, History, RotateCcw, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
export default function ChapterEdit() {
    const { chapterId, novelId } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [novel, setNovel] = useState(null);
    const [chapter, setChapter] = useState({
        title: '',
        content: ''
    });
    // State Fitur Draft & Riwayat
    const [history, setHistory] = useState([]);
    const [lastAutoSaved, setLastAutoSaved] = useState(null);
    const [showDraftNotice, setShowDraftNotice] = useState(null);
    const [isAutoSaving, setIsAutoSaving] = useState(false);
    const autoSaveRef = useRef(null);
    useEffect(() => {
        const u = StorageService.getCurrentUser();
        if (!u || u.role !== 'author') {
            navigate('/home');
            return;
        }
        setUser(u);
        if (novelId) {
            const n = StorageService.getNovelById(parseInt(novelId));
            if (n) {
                if (n.author_id !== u.id) {
                    navigate('/dashboard');
                    return;
                }
                setNovel(n);
                if (chapterId && chapterId !== 'new') {
                    const ch = n.chapters.find(c => c.id === parseInt(chapterId));
                    if (ch) {
                        setChapter(ch);
                        // Load history
                        const savedHistory = localStorage.getItem(`chapter_history_${novelId}_${chapterId}`);
                        if (savedHistory)
                            setHistory(JSON.parse(savedHistory));
                    }
                }
                // Cek apakah ada draft tersimpan
                const savedDraft = localStorage.getItem(`chapter_draft_${novelId}_${chapterId}`);
                if (savedDraft) {
                    const draft = JSON.parse(savedDraft);
                    // Hanya tampilkan notice jika draft berbeda dengan isi sekarang
                    setShowDraftNotice(draft);
                }
            }
        }
    }, [novelId, chapterId, navigate]);
    // AUTO-SAVE SETIAP 10 DETIK
    useEffect(() => {
        if (chapter.content && chapter.title) {
            autoSaveRef.current = setInterval(() => {
                saveDraft(true);
            }, 10000);
        }
        return () => {
            if (autoSaveRef.current)
                clearInterval(autoSaveRef.current);
        };
    }, [chapter.content, chapter.title]);
    // Fungsi Hitung Kata (Helper)
    const getWordCount = (str) => {
        return str.trim() ? str.trim().split(/\s+/).length : 0;
    };
    // 1. AUTO-SAVE DRAFT & MANUAL SAVE DRAFT
    const saveDraft = (isAuto = false) => {
        if (!novelId || !chapterId)
            return;
        const draft = {
            title: chapter.title || '',
            content: chapter.content || '',
            updatedAt: new Date().toISOString()
        };
        localStorage.setItem(`chapter_draft_${novelId}_${chapterId}`, JSON.stringify(draft));
        setLastAutoSaved(new Date().toLocaleTimeString());
        if (isAuto) {
            setIsAutoSaving(true);
            setTimeout(() => setIsAutoSaving(false), 2000);
        }
        else {
            alert('Draft berhasil disimpan secara manual!');
        }
    };
    // Fungsi Muat Draft
    const loadDraft = () => {
        if (showDraftNotice) {
            setChapter({
                ...chapter,
                title: showDraftNotice.title,
                content: showDraftNotice.content
            });
            setShowDraftNotice(null);
        }
    };
    // 4. PENYIMPANAN RIWAYAT (Saving to History)
    const addToHistory = (ch) => {
        if (!novelId || !chapterId)
            return;
        const newVersion = {
            id: Date.now(),
            title: ch.title || '',
            content: ch.content || '',
            wordCount: getWordCount(ch.content || ''),
            createdAt: new Date().toISOString()
        };
        const updatedHistory = [newVersion, ...history].slice(0, 5); // Ambil 5 terakhir
        setHistory(updatedHistory);
        localStorage.setItem(`chapter_history_${novelId}_${chapterId}`, JSON.stringify(updatedHistory));
    };
    // 3. RIWAYAT VERSI CHAPTER (Restore)
    const handleRestoreVersion = (version) => {
        if (window.confirm('Apakah Anda yakin ingin mengembalikan ke versi ini? Perubahan saat ini akan hilang jika belum disimpan.')) {
            setChapter({
                ...chapter,
                title: version.title,
                content: version.content
            });
        }
    };
    const handleChapterSubmit = (e) => {
        e.preventDefault();
        if (!novel)
            return;
        const newChapter = {
            id: chapter.id || Date.now(),
            novel_id: novel.id,
            title: chapter.title || 'Bab Tanpa Judul',
            content: chapter.content || '',
            order: chapter.order || (novel.chapters.length + 1),
            views: chapter.views || 0,
            created_at: chapter.created_at || new Date().toISOString()
        };
        let updatedChapters = [...novel.chapters];
        const index = updatedChapters.findIndex(ch => ch.id === newChapter.id);
        if (index !== -1) {
            updatedChapters[index] = newChapter;
        }
        else {
            updatedChapters.push(newChapter);
        }
        const updatedNovel = { ...novel, chapters: updatedChapters };
        StorageService.saveNovel(updatedNovel);
        // Simpan ke Riwayat saat submit permanen
        addToHistory(newChapter);
        // Hapus draft karena sudah disimpan permanen
        localStorage.removeItem(`chapter_draft_${novelId}_${chapterId}`);
        alert('Chapter berhasil disimpan secara permanen!');
        navigate(`/novel-edit/${novel.id}`);
    };
    if (!novel)
        return null;
    return (<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-32">
      <Link to={`/novel-edit/${novel.id}`} className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali ke Kelola Novel
      </Link>

      {/* Draft Notification Modal */}
      <AnimatePresence>
        {showDraftNotice && (<motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mb-8 p-6 bg-primary/10 border border-primary/20 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Clock size={24}/>
               </div>
               <div>
                  <h4 className="font-black text-[var(--text-primary)]">Draft Tersedia</h4>
                  <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-tight">Terakhir diperbarui: {new Date(showDraftNotice.updatedAt).toLocaleString('id-ID')}</p>
               </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
               <button onClick={() => setShowDraftNotice(null)} className="flex-1 md:flex-none px-6 py-3 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl font-bold text-xs text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-all">Nanti Saja</button>
               <button onClick={loadDraft} className="flex-1 md:flex-none btn-primary px-8 py-3 rounded-xl text-xs">Muat Draft</button>
            </div>
          </motion.div>)}
      </AnimatePresence>

      <form onSubmit={handleChapterSubmit} className="space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-[var(--text-primary)] flex items-center gap-3">
              <Type className="text-primary" size={32}/> {chapterId === 'new' ? 'Tulis Chapter Baru' : 'Edit Chapter'}
            </h1>
            <p className="text-[var(--text-muted)] font-bold uppercase tracking-widest text-xs mt-2 ml-1">
               {novel.title}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => saveDraft(false)} className="px-6 py-4 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl font-black text-xs uppercase tracking-widest text-[var(--text-primary)] hover:border-primary transition-all flex items-center gap-3">
              <Save size={18} className="text-[var(--text-muted)]"/> Simpan Draft
            </button>
            <button type="submit" className="btn-primary flex items-center justify-center gap-3 px-10 py-4 text-lg shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
              <Save size={22}/> Simpan Chapter
            </button>
          </div>
        </header>

        <main className="space-y-8">
           <div className="space-y-3">
            <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest ml-1">Judul Chapter</label>
            <input type="text" value={chapter.title} onChange={(e) => setChapter({ ...chapter, title: e.target.value })} placeholder="Contoh: Bab 1: Awal Mula Kejutan" className="w-full p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-3xl focus:outline-none focus:border-primary transition-all text-2xl font-black text-[var(--text-primary)] shadow-sm" required/>
          </div>

          <div className="space-y-3 relative">
             <div className="flex items-center justify-between px-1">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest leading-none">Isi Cerita</label>
                <div className="flex items-center gap-3">
                   {isAutoSaving && (<motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1.5 text-[10px] text-green-500 font-black uppercase tracking-widest">
                         <CheckCircle2 size={12}/> Tersimpan
                      </motion.div>)}
                   <div className="flex items-center gap-2 text-[10px] text-primary font-black uppercase tracking-tighter">
                      <Sparkles size={12}/> Sedang Menulis
                   </div>
                </div>
             </div>
            <textarea value={chapter.content} onChange={(e) => setChapter({ ...chapter, content: e.target.value })} placeholder="Tuliskan petualangan ceritamu di sini..." className="w-full p-8 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[2rem] focus:outline-none focus:border-primary transition-all min-h-[600px] text-lg font-medium text-[var(--text-primary)] leading-[1.8] shadow-sm" required></textarea>
            
            <div className="absolute bottom-6 right-8 text-[10px] font-black text-[var(--text-muted)] uppercase bg-[var(--bg-primary)] px-4 py-2 rounded-full border border-[var(--border)]">
               {chapter.content?.length || 0} Karakter | {getWordCount(chapter.content || 0)} Kata
            </div>
          </div>
        </main>
      </form>

      {/* 3. RIWAYAT VERSI CHAPTER */}
      <section className="mt-20 border-t border-[var(--border)] pt-16">
         <div className="flex items-center gap-4 mb-10">
            <div className="w-10 h-10 bg-[var(--bg-secondary)] rounded-xl flex items-center justify-center text-primary border border-[var(--border)]">
               <History size={20}/>
            </div>
            <h2 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight">Riwayat Versi</h2>
         </div>

         <div className="grid gap-6">
            {history.length > 0 ? history.map((version) => (<div key={version.id} className="p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[2rem] hover:border-primary/30 transition-all group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <span className="text-sm font-black text-[var(--text-primary)]">{new Date(version.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                           <span className="text-[10px] bg-primary/10 text-primary px-3 py-1 rounded-full font-black uppercase tracking-widest">{version.wordCount} Kata</span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] font-medium italic opacity-70">
                           "{version.content.substring(0, 40)}..."
                        </p>
                     </div>
                     <button onClick={() => handleRestoreVersion(version)} className="flex items-center justify-center gap-3 px-6 py-3 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl text-xs font-black text-[var(--text-primary)] hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                        <RotateCcw size={16}/> Kembalikan Versi
                     </button>
                  </div>
               </div>)) : (<div className="text-center py-20 bg-[var(--bg-secondary)] rounded-[2rem] border border-dashed border-[var(--border)] opacity-50">
                  <div className="w-16 h-16 bg-[var(--bg-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                     <History size={32} className="text-[var(--text-muted)]"/>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)]">Belum ada riwayat perubahan permanen.</p>
               </div>)}
         </div>
      </section>

      {/* AUTO-SAVE INDICATOR */}
      <div className="fixed bottom-10 right-10 z-[100]">
         <AnimatePresence>
            {lastAutoSaved && (<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[var(--bg-primary)] shadow-2xl border border-[var(--border)] px-6 py-3 rounded-full flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest flex items-center gap-2">
                   💾 Tersimpan otomatis <span className="text-[var(--text-primary)]">{lastAutoSaved}</span>
                </span>
              </motion.div>)}
         </AnimatePresence>
      </div>
    </div>);
}
