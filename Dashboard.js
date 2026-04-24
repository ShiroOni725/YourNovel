import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { Plus, Edit2, Trash2, Eye, LayoutGrid, FileText, ChevronRight, BarChart3, Library } from 'lucide-react';
export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [novels, setNovels] = useState([]);
    const [stats, setStats] = useState({ novels: 0, chapters: 0, views: 0, likes: 0 });
    const navigate = useNavigate();
    useEffect(() => {
        const u = StorageService.getCurrentUser();
        if (!u || u.role !== 'author') {
            navigate('/home');
            return;
        }
        setUser(u);
        const myNovels = StorageService.getNovels().filter(n => n.author_id === u.id);
        setNovels(myNovels);
        const totalChapters = myNovels.reduce((sum, n) => sum + n.chapters.length, 0);
        const totalViews = myNovels.reduce((sum, n) => sum + n.views, 0);
        const totalLikes = myNovels.reduce((sum, n) => sum + n.likes, 0);
        setStats({ novels: myNovels.length, chapters: totalChapters, views: totalViews, likes: totalLikes });
    }, [navigate]);
    const handleDelete = (id) => {
        if (confirm('Yakin ingin menghapus novel ini? Semua chapter akan ikut terhapus!')) {
            StorageService.deleteNovel(id);
            const updatedNovels = novels.filter(n => n.id !== id);
            setNovels(updatedNovels);
            setStats(prev => ({ ...prev, novels: updatedNovels.length }));
        }
    };
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black text-[var(--text-primary)] mb-2">✍️ Dashboard Penulis</h1>
          <p className="text-[var(--text-secondary)] font-medium">Kelola karya-karya terbaikmu di sini.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/series-manager" className="bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border)] hover:border-primary flex items-center gap-2 px-6 py-4 rounded-2xl font-black transition-all shadow-sm">
            <Library size={20} className="text-primary"/> Kelola Series
          </Link>
          <Link to="/novel-edit/new" className="btn-primary flex items-center gap-3 px-8 py-4 text-lg">
            <Plus size={22}/> Novel Baru
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <StatCard value={stats.novels} label="Novel" icon={<LayoutGrid className="text-blue-500" size={24}/>}/>
        <StatCard value={stats.chapters} label="Chapter" icon={<FileText className="text-purple-500" size={24}/>}/>
        <StatCard value={stats.views} label="Total Views" icon={<Eye className="text-green-500" size={24}/>}/>
        <StatCard value={stats.likes} label="Total Likes" icon={<BarChart3 className="text-orange-500" size={24}/>}/>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">📖 Novel Saya</h2>
        <div className="h-0.5 flex-1 bg-[var(--border)]"></div>
      </div>

      {novels.length > 0 ? (<div className="bg-[var(--bg-secondary)] rounded-3xl overflow-hidden border border-[var(--border)] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[var(--bg-tertiary)] text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-widest border-b border-[var(--border)]">
                <tr>
                  <th className="px-8 py-5">Judul</th>
                  <th className="px-8 py-5">Genre</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Views</th>
                  <th className="px-8 py-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {novels.map((novel) => (<tr key={novel.id} className="hover:bg-[var(--bg-primary)] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-primary/20 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                           {novel.cover ? <img src={novel.cover} className="w-full h-full object-cover"/> : <span className="text-xl">📖</span>}
                        </div>
                        <span className="font-bold text-[var(--text-primary)] text-sm group-hover:text-primary transition-colors">{novel.title}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold text-[var(--text-secondary)]">{novel.genre}</span>
                    </td>
                    <td className="px-8 py-6">
                      <StatusBadge status={novel.status}/>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2"><Eye size={14} className="text-[var(--text-muted)]"/> {novel.views}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end items-center gap-2">
                         <Link to={`/novel-edit/${novel.id}`} className="p-3 bg-[var(--bg-tertiary)] rounded-xl text-[var(--text-muted)] hover:bg-primary hover:text-white transition-all shadow-sm" title="Edit Novel">
                          <Edit2 size={18}/>
                        </Link>
                         <Link to={`/novel/${novel.id}`} className="p-3 bg-[var(--bg-tertiary)] rounded-xl text-[var(--text-muted)] hover:bg-green-500 hover:text-white transition-all shadow-sm" title="Lihat">
                          <ChevronRight size={18}/>
                        </Link>
                        <button onClick={() => handleDelete(novel.id)} className="p-3 bg-[var(--bg-tertiary)] rounded-xl text-[var(--text-muted)] hover:bg-red-500 hover:text-white transition-all shadow-sm" title="Hapus">
                          <Trash2 size={18}/>
                        </button>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>) : (<div className="text-center py-24 bg-[var(--bg-secondary)] rounded-3xl border-2 border-dashed border-[var(--border)] flex flex-col items-center">
          <div className="w-20 h-20 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 text-3xl">📭</div>
          <p className="text-xl font-black text-[var(--text-primary)] mb-2">Belum ada novel yang kamu tulis.</p>
          <p className="text-[var(--text-muted)] mb-8 font-medium">Ayo mulai tulis cerita pertamamu hari ini!</p>
          <Link to="/novel-edit/new" className="btn-primary px-10 py-4 flex items-center gap-2 text-lg">
            <Plus size={22}/> Buat Novel Pertama
          </Link>
        </div>)}
    </div>);
}
function StatCard({ value, label, icon }) {
    return (<div className="bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border)] shadow-sm group hover:border-primary transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-[var(--bg-primary)] rounded-2xl shadow-inner group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-[var(--text-primary)]">{value}</span>
        </div>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">{label}</p>
    </div>);
}
function StatusBadge({ status }) {
    const styles = {
        published: 'bg-green-100 text-green-700',
        draft: 'bg-yellow-100 text-yellow-700',
        completed: 'bg-blue-100 text-blue-700'
    };
    return (<span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${styles[status]}`}>
      {status}
    </span>);
}
