import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, Library, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
export default function SeriesList() {
    const [series, setSeries] = useState([]);
    useEffect(() => {
        setSeries(StorageService.getSeries());
    }, []);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/home" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali Jelajahi
      </Link>

      <header className="mb-16">
         <h1 className="text-4xl md:text-6xl font-black text-[var(--text-primary)] mb-4 tracking-tight">Koleksi Series</h1>
         <p className="text-[var(--text-muted)] font-medium max-w-2xl text-lg md:text-xl">Temukan cerita bersambung dan koleksi novel favoritmu dalam satu rangkuman.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {series.length > 0 ? series.map((s, idx) => (<motion.div key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
            <Link to={`/series/${s.id}`} className="block h-full bg-[var(--bg-secondary)] p-8 rounded-[2rem] border border-[var(--border)] hover:border-primary group transition-all relative overflow-hidden shadow-sm">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform"></div>
               <div className="relative z-10 h-full flex flex-col">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                     <Library size={24}/>
                  </div>
                  <h3 className="text-xl font-black text-[var(--text-primary)] mb-3 group-hover:text-primary transition-colors">{s.name}</h3>
                  <p className="text-sm text-[var(--text-muted)] font-medium leading-relaxed mb-8 flex-1 line-clamp-3">{s.description}</p>
                  <div className="flex items-center gap-2 text-xs font-black uppercase text-primary tracking-widest">
                     Lihat Series <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform"/>
                  </div>
               </div>
            </Link>
          </motion.div>)) : (<div className="col-span-full py-32 bg-[var(--bg-secondary)] rounded-[3rem] border-2 border-dashed border-[var(--border)] flex flex-col items-center justify-center opacity-50">
             <Library size={48} className="mb-4 text-[var(--text-muted)]"/>
             <p className="font-bold uppercase tracking-widest text-[var(--text-muted)]">Belum ada series yang dibuat.</p>
          </div>)}
      </div>
    </div>);
}
