import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { Save, ChevronLeft, Plus, Edit2, Trash2, FileText, LayoutGrid, LayoutList, Library } from 'lucide-react';
export default function NovelEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [mySeries, setMySeries] = useState([]);
    const [novel, setNovel] = useState({
        title: '',
        genre: 'Fantasi',
        description: '',
        status: 'draft',
        chapters: [],
        seriesId: undefined,
        seriesOrder: 1
    });
    useEffect(() => {
        const u = StorageService.getCurrentUser();
        if (!u || u.role !== 'author') {
            navigate('/home');
            return;
        }
        setUser(u);
        setMySeries(StorageService.getSeries().filter(s => s.authorId === u.id));
        if (id && id !== 'new') {
            const n = StorageService.getNovelById(parseInt(id));
            if (n) {
                if (n.author_id !== u.id) {
                    navigate('/dashboard');
                    return;
                }
                setNovel(n);
            }
        }
    }, [id, navigate]);
    const handleNovelSubmit = (e) => {
        e.preventDefault();
        if (!user)
            return;
        const novelData = {
            id: novel.id || Date.now(),
            title: novel.title || 'Tanpa Judul',
            author_id: user.id,
            author_name: user.username,
            genre: novel.genre || 'Fantasi',
            description: novel.description || '',
            cover: novel.cover || null,
            status: novel.status || 'draft',
            views: novel.views || 0,
            likes: novel.likes || 0,
            rating: novel.rating || 0,
            created_at: novel.created_at || new Date().toISOString(),
            seriesId: novel.seriesId,
            seriesOrder: novel.seriesOrder,
            chapters: novel.chapters || []
        };
        StorageService.saveNovel(novelData);
        alert('Informasi novel disimpan!');
        if (!id || id === 'new') {
            navigate(`/novel-edit/${novelData.id}`);
        }
    };
    const deleteChapter = (chapterId) => {
        if (confirm('Yakin ingin menghapus chapter ini?')) {
            const updatedChapters = (novel.chapters || []).filter(ch => ch.id !== chapterId);
            const updatedNovel = { ...novel, chapters: updatedChapters };
            StorageService.saveNovel(updatedNovel);
            setNovel(updatedNovel);
        }
    };
    return (<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali ke Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Novel Info Form */}
        <div className="lg:col-span-1">
           <form onSubmit={handleNovelSubmit} className="space-y-8 sticky top-24">
            <h2 className="text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
               <LayoutGrid className="text-primary" size={24}/> Info Novel
            </h2>

            <div className="space-y-6 bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border)] shadow-sm">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Judul Novel</label>
                <input type="text" value={novel.title} onChange={(e) => setNovel({ ...novel, title: e.target.value })} placeholder="Contoh: Petualangan di Negeri Awan" className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-[var(--text-primary)]" required/>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Genre</label>
                <select value={novel.genre} onChange={(e) => setNovel({ ...novel, genre: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-[var(--text-primary)]">
                  <option value="Fantasi">🧙 Fantasi</option>
                  <option value="Roman">💕 Roman</option>
                  <option value="Misteri">🕵️ Misteri</option>
                  <option value="Horor">👻 Horor</option>
                  <option value="Komedi">😂 Komedi</option>
                  <option value="Petualangan">🗺️ Petualangan</option>
                  <option value="Sci-Fi">🚀 Sci-Fi</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Deskripsi / Sinopsis</label>
                <textarea value={novel.description} onChange={(e) => setNovel({ ...novel, description: e.target.value })} placeholder="Ceritakan gambaran singkat ceritamu..." className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all min-h-[150px] font-medium text-[var(--text-primary)] leading-relaxed" required></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest text-primary flex items-center justify-between">
                   <span>Bagian dari Series</span>
                   <Link to="/series-manager" className="hover:underline flex items-center gap-1 font-black"><Library size={10}/> Kelola Series</Link>
                </label>
                <div className="flex gap-2">
                  <select value={novel.seriesId || ''} onChange={(e) => setNovel({ ...novel, seriesId: e.target.value ? parseInt(e.target.value) : undefined })} className="flex-1 p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-[var(--text-primary)]">
                    <option value="">Bukan Series</option>
                    {mySeries.map(s => <option key={s.id} value={s.id}>📚 {s.name}</option>)}
                  </select>
                  {novel.seriesId && (<input type="number" value={novel.seriesOrder || 1} onChange={(e) => setNovel({ ...novel, seriesOrder: parseInt(e.target.value) })} placeholder="No" className="w-16 p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-center" title="Buku Ke-"/>)}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Status</label>
                <select value={novel.status} onChange={(e) => setNovel({ ...novel, status: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-[var(--text-primary)]">
                  <option value="draft">✏️ Draft (Belum Publik)</option>
                  <option value="published">📢 Published (Dapat Dibaca)</option>
                  <option value="completed">✅ Completed (Tamat)</option>
                </select>
              </div>

              <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-3 text-lg shadow-lg shadow-primary/20">
                <Save size={20}/> Simpan Info
              </button>
            </div>
          </form>
        </div>

        {/* Chapter Management */}
        <div className="lg:col-span-2 space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
              <LayoutList className="text-primary" size={24}/> Daftar Chapter
            </h2>
            {id && id !== 'new' && (<Link to={`/chapter-edit/new/${id}`} className="bg-primary text-white p-2 sm:px-4 sm:py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-primary-dark transition-all shadow-md active:scale-95">
                <Plus size={18}/> <span className="hidden sm:inline">Tambah Chapter</span>
              </Link>)}
          </div>

          {!id || id === 'new' ? (<div className="bg-[var(--bg-secondary)] p-12 rounded-3xl border border-[var(--border)] flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[var(--bg-primary)] rounded-full flex items-center justify-center mb-6 text-2xl shadow-inner">💡</div>
              <p className="text-lg font-black text-[var(--text-primary)] mb-2">Simpan info novel dulu</p>
              <p className="text-[var(--text-muted)] font-medium">Kamu baru bisa menambah kepingan cerita setelah menyimpan informasi dasar novel.</p>
            </div>) : (<div className="space-y-4">
              {novel.chapters && novel.chapters.length > 0 ? (novel.chapters.map((ch, idx) => (<div key={ch.id} className="bg-[var(--bg-secondary)] p-6 rounded-2xl border border-[var(--border)] flex items-center justify-between group hover:border-primary transition-all shadow-sm">
                    <div className="flex items-center gap-6">
                       <span className="w-10 h-10 flex items-center justify-center bg-[var(--bg-primary)] text-primary rounded-xl font-black shadow-inner">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-[var(--text-primary)] group-hover:text-primary transition-colors">{ch.title}</h4>
                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-1 font-medium">
                          <FileText size={14}/> {ch.content.length} karakter &nbsp; • &nbsp; {new Date(ch.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <Link to={`/chapter-edit/${ch.id}/${novel.id}`} className="p-3 bg-[var(--bg-primary)] rounded-xl text-[var(--text-muted)] hover:bg-primary hover:text-white transition-all shadow-sm">
                        <Edit2 size={18}/>
                      </Link>
                      <button onClick={() => deleteChapter(ch.id)} className="p-3 bg-[var(--bg-primary)] rounded-xl text-[var(--text-muted)] hover:bg-red-500 hover:text-white transition-all shadow-sm">
                        <Trash2 size={18}/>
                      </button>
                    </div>
                  </div>))) : (<div className="text-center py-20 bg-[var(--bg-secondary)] rounded-3xl border-2 border-dashed border-[var(--border)]">
                   <p className="text-[var(--text-muted)] font-bold italic mb-6">Belum ada chapter. Mari mulai menulis!</p>
                   <Link to={`/chapter-edit/new/${id}`} className="btn-primary inline-flex items-center gap-2 px-8 py-3">
                    <Plus size={20}/> Tulis Bab 1
                   </Link>
                </div>)}
            </div>)}
        </div>
      </div>
    </div>);
}
