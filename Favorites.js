import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import NovelCard from '../components/NovelCard';
import { Heart, Search } from 'lucide-react';
export default function Favorites() {
    const [novels, setNovels] = useState([]);
    const [user, setUser] = useState(null);
    useEffect(() => {
        const u = StorageService.getCurrentUser();
        if (u) {
            setUser(u);
            const favs = StorageService.getFavorites(u.id);
            const allNovels = StorageService.getNovels().filter(n => favs.includes(n.id));
            setNovels(allNovels);
        }
    }, []);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-4 mb-12">
        <div className="p-4 bg-red-50 text-red-500 rounded-2xl shadow-sm">
          <Heart size={32} className="fill-red-500"/>
        </div>
        <div>
          <h1 className="text-4xl font-black text-[var(--text-primary)]">Rak Bacaan Saya</h1>
          <p className="text-[var(--text-secondary)] font-medium">Buku-buku favorit yang kamu simpan untuk nanti.</p>
        </div>
      </div>

      {novels.length > 0 ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {novels.map(novel => (<NovelCard key={novel.id} novel={novel}/>))}
        </div>) : (<div className="text-center py-32 bg-[var(--bg-secondary)] rounded-[3rem] border-2 border-dashed border-[var(--border)] flex flex-col items-center">
          <div className="w-24 h-24 bg-[var(--bg-primary)] rounded-full flex items-center justify-center mb-8 text-4xl shadow-inner">📚</div>
          <h3 className="text-2xl font-black text-[var(--text-primary)] mb-4">Rak bacaan masih kosong.</h3>
          <p className="text-[var(--text-muted)] max-w-md mx-auto mb-10 font-medium leading-relaxed">
            Temukan novel menarik di beranda dan klik ❤️ untuk menyimpannya ke rak bacaan pribadimu!
          </p>
          <Link to="/home" className="btn-primary px-10 py-4 flex items-center gap-3 text-lg group">
             Jelajahi Novel <Search size={22} className="group-hover:scale-110 transition-transform"/>
          </Link>
        </div>)}
    </div>);
}
