import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, Eye, Heart, BookOpen } from 'lucide-react';
import NovelCard from '../components/NovelCard';
import { motion } from 'motion/react';
export default function SeriesDetail() {
    const { id } = useParams();
    const [series, setSeries] = useState(null);
    const [universe, setUniverse] = useState(null);
    const [novels, setNovels] = useState([]);
    useEffect(() => {
        if (id) {
            const s = StorageService.getSeriesById(parseInt(id));
            if (s) {
                setSeries(s);
                if (s.universeId) {
                    setUniverse(StorageService.getUniverseById(s.universeId) || null);
                }
                const seriesNovels = StorageService.getNovels()
                    .filter(n => n.seriesId === s.id && n.status === 'published')
                    .sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0));
                setNovels(seriesNovels);
            }
        }
    }, [id]);
    if (!series)
        return null;
    const totalViews = novels.reduce((acc, n) => acc + (n.views || 0), 0);
    const totalLikes = novels.reduce((acc, n) => acc + (n.likes || 0), 0);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/home" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali Jelajahi
      </Link>

      <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[var(--bg-secondary)] rounded-[3rem] p-10 md:p-16 border border-[var(--border)] shadow-xl mb-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full -mr-48 -mt-48"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center text-center md:text-left">
           <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-[2rem] flex items-center justify-center text-5xl shadow-2xl animate-pulse">📚</div>
           <div className="flex-1">
              <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                 <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-4 py-1.5 rounded-full">Official Series</span>
                 {universe && <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full">🌌 {universe.name}</span>}
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-[var(--text-primary)] mb-4 tracking-tight">{series.name}</h1>
              <p className="text-lg md:text-xl font-medium text-[var(--text-secondary)] opacity-80 max-w-2xl">{series.description}</p>
           </div>
        </div>

        <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-[var(--border)] max-w-3xl mx-auto md:mx-0">
           <div className="text-center md:text-left">
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1 flex items-center justify-center md:justify-start gap-1"><BookOpen size={10}/> Novels</p>
              <p className="text-2xl font-black text-[var(--text-primary)]">{novels.length}</p>
           </div>
           <div className="text-center md:text-left">
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1 flex items-center justify-center md:justify-start gap-1"><Eye size={10}/> Total Views</p>
              <p className="text-2xl font-black text-[var(--text-primary)]">{totalViews}</p>
           </div>
           <div className="text-center md:text-left">
              <p className="text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1 flex items-center justify-center md:justify-start gap-1"><Heart size={10}/> Total Likes</p>
              <p className="text-2xl font-black text-[var(--text-primary)]">{totalLikes}</p>
           </div>
        </div>
      </motion.header>

      <section className="space-y-10">
         <h2 className="text-2xl font-black text-[var(--text-primary)] border-l-4 border-primary pl-4">Urutan Bacaan</h2>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
           {novels.map((n, idx) => (<div key={n.id} className="relative group">
                <div className="absolute -top-4 -left-4 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-black z-20 shadow-lg border-4 border-[var(--bg-primary)] group-hover:scale-110 transition-transform">
                   {idx + 1}
                </div>
                <NovelCard novel={n}/>
             </div>))}
         </div>
      </section>
    </div>);
}
