import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, Library, BookOpen } from 'lucide-react';
import NovelCard from '../components/NovelCard';
import { motion } from 'motion/react';
export default function UniverseDetail() {
    const { id } = useParams();
    const [universe, setUniverse] = useState(null);
    const [seriesList, setSeriesList] = useState([]);
    const [novels, setNovels] = useState([]);
    useEffect(() => {
        if (id) {
            const u = StorageService.getUniverseById(parseInt(id));
            if (u) {
                setUniverse(u);
                const relatedSeries = StorageService.getSeries().filter(s => s.universeId === u.id);
                setSeriesList(relatedSeries);
                const seriesIds = relatedSeries.map(s => s.id);
                const universeNovels = StorageService.getNovels().filter(n => n.seriesId && seriesIds.includes(n.seriesId) && n.status === 'published');
                setNovels(universeNovels);
            }
        }
    }, [id]);
    if (!universe)
        return null;
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/home" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali Jelajahi
      </Link>

      <motion.header initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[var(--bg-secondary)] rounded-[3rem] p-12 md:p-20 border border-[var(--border)] shadow-2xl mb-20 relative overflow-hidden text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-500/5 blur-[120px] rounded-full -mt-[400px]"></div>
        
        <div className="relative z-10">
           <div className="w-24 h-24 bg-indigo-600 text-white rounded-[2.5rem] flex items-center justify-center text-5xl mx-auto mb-8 shadow-2xl shadow-indigo-500/20 animate-spin-slow">🌌</div>
           <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-6 py-2 rounded-full mb-6 inline-block">Shared Universe</span>
           <h1 className="text-5xl md:text-7xl font-black text-[var(--text-primary)] mb-6 tracking-tight">{universe.name}</h1>
           <p className="text-xl font-medium text-[var(--text-secondary)] opacity-80 max-w-3xl mx-auto leading-relaxed">{universe.description}</p>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
         {/* Series in this Universe */}
         <div className="lg:col-span-1 space-y-10">
            <h2 className="text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
               <Library className="text-primary" size={24}/> Series Terdaftar
            </h2>
            <div className="space-y-4">
               {seriesList.length > 0 ? seriesList.map(s => (<Link key={s.id} to={`/series/${s.id}`} className="block p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl hover:border-primary group transition-all">
                     <h4 className="font-black text-[var(--text-primary)] group-hover:text-primary transition-colors mb-2">{s.name}</h4>
                     <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">{s.description}</p>
                  </Link>)) : (<p className="text-sm font-bold text-[var(--text-muted)] italic">Belum ada series dalam universe ini.</p>)}
            </div>
         </div>

         {/* Novels in this Universe */}
         <div className="lg:col-span-2 space-y-10">
            <h2 className="text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
               <BookOpen className="text-primary" size={24}/> Novel di Universe Ini
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
               {novels.length > 0 ? novels.map(n => (<NovelCard key={n.id} novel={n}/>)) : (<div className="sm:col-span-2 text-center py-20 bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--border)] rounded-[2rem] opacity-50">
                     <p className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest">Belum ada novel yang dipublikasikan.</p>
                  </div>)}
            </div>
         </div>
      </div>
    </div>);
}
