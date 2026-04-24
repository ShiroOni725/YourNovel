import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, Plus, Trash2, Library, Globe, BookOpen } from 'lucide-react';
export default function SeriesUniverseManager() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [series, setSeries] = useState([]);
    const [universes, setUniverses] = useState([]);
    const [newSeries, setNewSeries] = useState({ name: '', description: '', universeId: '' });
    const [newUniverse, setNewUniverse] = useState({ name: '', description: '' });
    useEffect(() => {
        const u = StorageService.getCurrentUser();
        if (!u || u.role !== 'author') {
            navigate('/home');
            return;
        }
        setUser(u);
        refreshData(u.id);
    }, [navigate]);
    const refreshData = (userId) => {
        setSeries(StorageService.getSeries().filter(s => s.authorId === userId));
        setUniverses(StorageService.getUniverses().filter(u => u.authorId === userId));
    };
    const handleCreateSeries = (e) => {
        e.preventDefault();
        if (!user)
            return;
        const s = {
            id: Date.now(),
            name: newSeries.name,
            description: newSeries.description,
            authorId: user.id,
            universeId: newSeries.universeId ? parseInt(newSeries.universeId) : undefined
        };
        StorageService.saveSeries(s);
        setNewSeries({ name: '', description: '', universeId: '' });
        refreshData(user.id);
    };
    const handleCreateUniverse = (e) => {
        e.preventDefault();
        if (!user)
            return;
        const u = {
            id: Date.now(),
            name: newUniverse.name,
            description: newUniverse.description,
            authorId: user.id
        };
        StorageService.saveUniverse(u);
        setNewUniverse({ name: '', description: '' });
        refreshData(user.id);
    };
    const deleteSeries = (id) => {
        if (user && confirm('Hapus series ini? Novel di dalamnya tidak akan terhapus, hanya dilepas dari series.')) {
            StorageService.deleteSeries(id);
            refreshData(user.id);
        }
    };
    const deleteUniverse = (id) => {
        if (user && confirm('Hapus universe ini? Series di dalamnya akan dilepas dari universe.')) {
            StorageService.deleteUniverse(id);
            refreshData(user.id);
        }
    };
    if (!user)
        return null;
    return (<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali ke Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Universe Section */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-[var(--text-primary)] flex items-center gap-4">
              <Globe className="text-primary" size={32}/> Universe
            </h2>
          </div>

          <form onSubmit={handleCreateUniverse} className="bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-primary">Buat Universe Baru</h3>
            <input type="text" placeholder="Nama Universe (contoh: Nusantara Fantasy)" value={newUniverse.name} onChange={(e) => setNewUniverse({ ...newUniverse, name: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary font-bold" required/>
            <textarea placeholder="Deskripsi singkat universe..." value={newUniverse.description} onChange={(e) => setNewUniverse({ ...newUniverse, description: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary font-medium min-h-[100px]" required></textarea>
            <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-2">
              <Plus size={18}/> Daftarkan Universe
            </button>
          </form>

          <div className="space-y-4">
            {universes.map(u => (<div key={u.id} className="bg-[var(--bg-secondary)] p-6 rounded-2xl border border-[var(--border)] flex items-center justify-between group hover:border-primary transition-all shadow-sm">
                <div>
                  <h4 className="font-black text-[var(--text-primary)]">{u.name}</h4>
                  <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">{u.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/universe/${u.id}`} className="p-3 bg-[var(--bg-primary)] rounded-xl text-primary hover:bg-primary hover:text-white transition-all"><BookOpen size={16}/></Link>
                  <button onClick={() => deleteUniverse(u.id)} className="p-3 bg-[var(--bg-primary)] rounded-xl text-[var(--text-muted)] hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16}/></button>
                </div>
              </div>))}
          </div>
        </section>

        {/* Series Section */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-[var(--text-primary)] flex items-center gap-4">
              <Library className="text-primary" size={32}/> Series
            </h2>
          </div>

          <form onSubmit={handleCreateSeries} className="bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-primary">Buat Series Baru</h3>
            <input type="text" placeholder="Nama Series (contoh: Hikayat Pedang Langit)" value={newSeries.name} onChange={(e) => setNewSeries({ ...newSeries, name: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary font-bold" required/>
            <textarea placeholder="Deskripsi series..." value={newSeries.description} onChange={(e) => setNewSeries({ ...newSeries, description: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary font-medium min-h-[100px]" required></textarea>
            <select value={newSeries.universeId} onChange={(e) => setNewSeries({ ...newSeries, universeId: e.target.value })} className="w-full p-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary font-bold">
              <option value="">Tanpa Universe</option>
              {universes.map(u => <option key={u.id} value={u.id}>🌌 {u.name}</option>)}
            </select>
            <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-2">
              <Plus size={18}/> Buat Series
            </button>
          </form>

          <div className="space-y-4">
            {series.map(s => (<div key={s.id} className="bg-[var(--bg-secondary)] p-6 rounded-2xl border border-[var(--border)] flex items-center justify-between group hover:border-primary transition-all shadow-sm">
                <div>
                  <h4 className="font-black text-[var(--text-primary)]">{s.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    {s.universeId && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black">🌌 {universes.find(u => u.id === s.universeId)?.name}</span>}
                    <p className="text-xs text-[var(--text-muted)] line-clamp-1">{s.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/series/${s.id}`} className="p-3 bg-[var(--bg-primary)] rounded-xl text-primary hover:bg-primary hover:text-white transition-all"><BookOpen size={16}/></Link>
                  <button onClick={() => deleteSeries(s.id)} className="p-3 bg-[var(--bg-primary)] rounded-xl text-[var(--text-muted)] hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16}/></button>
                </div>
              </div>))}
          </div>
        </section>
      </div>
    </div>);
}
