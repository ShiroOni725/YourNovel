import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, Globe, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
export default function UniverseList() {
    const [universes, setUniverses] = useState([]);
    useEffect(() => {
        setUniverses(StorageService.getUniverses());
    }, []);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/home" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-colors font-bold mb-8 group">
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> Kembali Jelajahi
      </Link>

      <header className="mb-16">
         <div className="flex items-center gap-3 mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-5 py-2 rounded-full flex items-center gap-2">
               <Sparkles size={12}/> Collaborative Worlds
            </span>
         </div>
         <h1 className="text-4xl md:text-6xl font-black text-[var(--text-primary)] mb-4 tracking-tight">Shared Universes</h1>
         <p className="text-[var(--text-muted)] font-medium max-w-2xl text-lg md:text-xl">Eksplorasi dunia fantasi luas di mana banyak cerita saling terhubung dalam satu alam semesta.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {universes.length > 0 ? universes.map((u, idx) => (<motion.div key={u.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}>
            <Link to={`/universe/${u.id}`} className="block h-full bg-[var(--bg-secondary)] p-10 md:p-14 rounded-[3rem] border border-[var(--border)] hover:border-indigo-500 group transition-all relative overflow-hidden shadow-sm">
               <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mb-32 group-hover:scale-150 transition-transform"></div>
               <div className="relative z-10 h-full flex flex-col items-center text-center md:items-start md:text-left">
                  <div className="w-16 h-16 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-indigo-500/20 group-hover:rotate-12 transition-transform">
                     <Globe size={32}/>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-[var(--text-primary)] mb-4 group-hover:text-indigo-600 transition-colors">{u.name}</h3>
                  <p className="text-base text-[var(--text-muted)] font-medium leading-relaxed mb-10 flex-1 line-clamp-3">{u.description}</p>
                  <div className="flex items-center gap-3 text-sm font-black uppercase text-indigo-600 tracking-[0.2em]">
                     Masuki Universe <ArrowRight size={18} className="group-hover:translate-x-3 transition-transform"/>
                  </div>
               </div>
            </Link>
          </motion.div>)) : (<div className="col-span-full py-32 bg-[var(--bg-secondary)] rounded-[3rem] border-2 border-dashed border-[var(--border)] flex flex-col items-center justify-center opacity-50">
             <Globe size={48} className="mb-4 text-[var(--text-muted)]"/>
             <p className="font-bold uppercase tracking-widest text-[var(--text-muted)]">Belum ada universe yang terdaftar.</p>
          </div>)}
      </div>
    </div>);
}
