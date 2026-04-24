import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import NovelCard from '../components/NovelCard';
import { Search, SlidersHorizontal, Sparkles, Flame, Clock, Trophy, Library, Globe, ArrowRight, Target, Globe2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
export default function Home() {
    const navigate = useNavigate();
    const [novels, setNovels] = useState([]);
    const [series, setSeries] = useState([]);
    const [universes, setUniverses] = useState([]);
    const [recommendedNovels, setRecommendedNovels] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGenre, setSelectedGenre] = useState(new URLSearchParams(window.location.search).get('genre') || 'all');
    const [sortBy, setSortBy] = useState(new URLSearchParams(window.location.search).get('sort') || 'popular');
    const [selectedRegion, setSelectedRegion] = useState('Global');
    const [lastReadNovel, setLastReadNovel] = useState(null);
    const regions = ['Global', 'Asia', 'Eropa', 'Amerika'];
    const genres = [
        { id: 'all', label: 'Semua Genre', icon: '📚' },
        { id: 'Fantasi', label: 'Fantasi', icon: '🧙' },
        { id: 'Romansa', label: 'Romansa', icon: '💕' },
        { id: 'Misteri', label: 'Misteri', icon: '🕵️' },
        { id: 'Horor', label: 'Horor', icon: '👻' },
        { id: 'Aksi', label: 'Aksi', icon: '⚔️' },
        { id: 'Sci-Fi', label: 'Sci-Fi', icon: '🚀' },
    ];
    const fetchContent = () => {
        const allNovels = StorageService.getNovels().filter(n => n.status === 'published');
        setNovels(allNovels);
        setSeries(StorageService.getSeries().slice(0, 5));
        setUniverses(StorageService.getUniverses().slice(0, 4));
        const user = StorageService.getCurrentUser();
        if (user) {
            // Find the most recently read novel
            const allProgress = allNovels.map(n => StorageService.getProgress(user.id, n.id)).filter(p => p !== null);
            if (allProgress.length > 0) {
                const sortedProgress = allProgress.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
                const latest = allNovels.find(n => n.id === sortedProgress[0].novel_id);
                if (latest)
                    setLastReadNovel(latest);
            }
            // Generate Recommended Feed
            const prefs = StorageService.getUserPreferences(user.id);
            const userRatings = allNovels.map(n => ({ novelId: n.id, rating: StorageService.getUserRating(user.id, n.id), genre: n.genre }))
                .filter(r => r.rating !== null);
            const topRatedGenres = Array.from(new Set(userRatings.filter(r => r.rating >= 4).map(r => r.genre)));
            const combinedFavoriteGenres = Array.from(new Set([...prefs.favoriteGenres, ...topRatedGenres]));
            const interactionIds = [...prefs.likedNovelIds, ...prefs.dislikedNovelIds, ...userRatings.map(r => r.novelId)];
            let recs = allNovels.filter(n => !interactionIds.includes(n.id) &&
                !prefs.dislikedNovelIds.includes(n.id) &&
                (combinedFavoriteGenres.length === 0 || combinedFavoriteGenres.includes(n.genre))).sort((a, b) => b.rating - a.rating);
            // Fallback to top rated if no algorithmic recs
            if (recs.length === 0) {
                recs = allNovels.sort((a, b) => b.rating - a.rating).slice(0, 6);
            }
            setRecommendedNovels(recs.slice(0, 12));
        }
        else {
            // Guest recommendations
            setRecommendedNovels(allNovels.sort((a, b) => b.rating - a.rating).slice(0, 6));
        }
    };
    useEffect(() => {
        fetchContent();
    }, []);
    const filteredNovels = (sortBy === 'for-you' ? recommendedNovels : novels)
        .filter(n => (n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.author_name.toLowerCase().includes(searchQuery.toLowerCase())) &&
        (selectedGenre === 'all' || n.genre === selectedGenre) &&
        (sortBy !== 'popular' || selectedRegion === 'Global' || n.region === selectedRegion))
        .sort((a, b) => {
        if (sortBy === 'latest')
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        if (sortBy === 'popular')
            return b.views - a.views;
        if (sortBy === 'top')
            return b.rating - a.rating;
        return 0;
    });
    return (<div className="pt-20 md:pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Header */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-8 md:mb-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-4 shadow-sm">
           <Sparkles size={10} className="md:w-3 md:h-3"/> Kurasi Terbaik
        </div>
        <h1 className="text-2xl md:text-4xl lg:text-6xl font-black text-[var(--text-primary)] mb-3 md:mb-4 tracking-tighter leading-tight">
          Temukan Petualangan <span className="text-primary italic serif">Tanpa Batas</span>
        </h1>
        <p className="max-w-md mx-auto text-[10px] md:text-base text-[var(--text-secondary)] font-medium leading-relaxed opacity-70 px-2">
          Jelajahi ribuan mahakarya dari penulis berbakat di seluruh nusantara.
        </p>
      </motion.div>

      {/* Continue Reading Section */}
      <AnimatePresence>
        {lastReadNovel && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-8 md:mb-12">
            <div className="bg-primary/5 border border-primary/10 rounded-2xl md:rounded-[2rem] p-4 md:p-8 flex flex-col md:flex-row items-center gap-4 md:gap-6 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2"></div>
               <div className="w-16 h-24 md:w-24 md:h-36 shrink-0 rounded-lg md:rounded-xl overflow-hidden shadow-lg relative z-10">
                  <img src={lastReadNovel.cover || 'https://picsum.photos/seed/novel/400/600'} alt={lastReadNovel.title} className="w-full h-full object-cover" referrerPolicy="no-referrer"/>
               </div>
               <div className="flex-1 text-center md:text-left relative z-10">
                  <div className="text-[8px] font-black uppercase tracking-[0.2em] text-primary mb-1 md:mb-2 text-center md:text-left">Lanjutkan</div>
                  <h2 className="text-lg md:text-2xl font-black text-[var(--text-primary)] mb-1 tracking-tight text-center md:text-left">{lastReadNovel.title}</h2>
                  <div className="flex justify-center md:justify-start">
                    <button onClick={() => navigate(`/novel/${lastReadNovel.id}`)} className="btn-primary px-4 md:px-6 py-2 rounded-lg text-[9px] md:text-xs flex items-center gap-2 mt-2">
                      Baca Sekarang <Flame size={12}/>
                    </button>
                  </div>
               </div>
            </div>
          </motion.div>)}
      </AnimatePresence>

      {/* Series Spotlight */}
      {series.length > 0 && searchQuery === '' && (<motion.section initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-12 md:mb-16">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
              <Library className="text-primary" size={24}/> Koleksi Series
            </h2>
            <Link to="/series" className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-2">
              Lihat Semua <ArrowRight size={14}/>
            </Link>
          </div>
          <div className="flex gap-4 md:gap-6 overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {series.map(s => (<Link key={s.id} to={`/series/${s.id}`} className="min-w-[280px] md:min-w-[320px] bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border)] hover:border-primary transition-all group shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black text-[var(--text-primary)] group-hover:text-primary transition-colors mb-2">{s.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] font-medium line-clamp-2 leading-relaxed">{s.description}</p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                   <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">Explore Series</span>
                   <div className="w-8 h-8 rounded-full bg-[var(--bg-primary)] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                      <ArrowRight size={14}/>
                   </div>
                </div>
              </Link>))}
          </div>
        </motion.section>)}

      {/* Universe Hub */}
      {universes.length > 0 && searchQuery === '' && (<motion.section initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-12 md:mb-16">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] flex items-center gap-3">
              <Globe className="text-indigo-600" size={24}/> Shared Universes
            </h2>
            <Link to="/universe" className="text-[10px] md:text-xs font-black uppercase tracking-widest text-indigo-600 hover:underline flex items-center gap-2">
              Jelajahi Dunia <ArrowRight size={14}/>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {universes.map(u => (<Link key={u.id} to={`/universe/${u.id}`} className="bg-indigo-600 p-8 rounded-[2.5rem] text-white hover:scale-[1.02] active:scale-[0.98] transition-all relative overflow-hidden group shadow-lg shadow-indigo-500/20">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform"></div>
                <div className="relative z-10">
                   <h3 className="text-2xl font-black mb-2 tracking-tight">{u.name}</h3>
                   <p className="text-sm font-medium opacity-80 line-clamp-2 mb-6">{u.description}</p>
                   <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                      Enter Universe <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform"/>
                   </div>
                </div>
              </Link>))}
          </div>
        </motion.section>)}

      <div className="flex items-center gap-3 mb-8">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">🚀 Jelajahi Novel</h2>
        <div className="h-0.5 flex-1 bg-[var(--border)]"></div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-4 md:gap-6 mb-8 md:mb-12 items-start lg:items-center justify-between">
        <div className="relative w-full lg:max-w-lg group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-primary transition-colors w-4 h-4 md:w-5 md:h-5"/>
          <input type="text" placeholder="Cari novel..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 md:pl-12 pr-4 py-2.5 md:py-3.5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all text-sm md:text-base font-medium shadow-sm"/>
        </div>

        <div className="flex flex-wrap gap-2">
          <SortButton active={sortBy === 'for-you'} onClick={() => setSortBy('for-you')}>
            <Target size={14}/> Untukmu
          </SortButton>
          <SortButton active={sortBy === 'popular'} onClick={() => setSortBy('popular')}>
            <Flame size={14}/> Populer
          </SortButton>
          <SortButton active={sortBy === 'latest'} onClick={() => setSortBy('latest')}>
            <Clock size={14}/> Terbaru
          </SortButton>
          <SortButton active={sortBy === 'top'} onClick={() => setSortBy('top')}>
            <Trophy size={14}/> Top
          </SortButton>
        </div>
      </div>

      <AnimatePresence>
        {sortBy === 'popular' && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-full text-[var(--text-muted)]">
              <Globe2 size={12}/> <span className="text-[10px] font-black uppercase">Region:</span>
            </div>
            {regions.map(r => (<button key={r} onClick={() => setSelectedRegion(r)} className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${selectedRegion === r
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-secondary)] hover:border-primary'}`}>
                {r}
              </button>))}
          </motion.div>)}
      </AnimatePresence>

      <div className="flex flex-col lg:flex-row gap-6 md:gap-10">
        {/* Genre Sidebar */}
        <aside className="w-full lg:w-56 shrink-0">
          <div className="lg:sticky lg:top-32 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl md:rounded-[2rem] p-5 md:p-6 shadow-sm">
             <div className="flex items-center gap-2 mb-4 md:mb-6 pb-2 md:pb-3 border-b border-[var(--border)]">
                <SlidersHorizontal size={14} className="text-primary"/>
                <h3 className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[var(--text-primary)]">Genre</h3>
             </div>
             <div className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-hide">
                {genres.map(genre => (<button key={genre.id} onClick={() => setSelectedGenre(genre.id)} className={`whitespace-nowrap lg:w-full text-left px-3.5 md:px-4 py-2 md:py-3 rounded-lg md:rounded-xl text-[9px] md:text-xs font-black transition-all group flex items-center gap-2 ${selectedGenre === genre.id
                ? 'bg-primary text-white shadow-md'
                : 'text-[var(--text-secondary)] hover:bg-primary/5 hover:text-primary bg-[var(--bg-primary)]'}`}>
                    <span>{genre.icon} {genre.label}</span>
                  </button>))}
             </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredNovels.length > 0 ? (filteredNovels.map((novel, idx) => (<motion.div key={novel.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4, delay: idx * 0.05 }}>
                    <NovelCard novel={novel} onInteraction={fetchContent}/>
                  </motion.div>))) : (<div className="col-span-full py-40 text-center bg-[var(--bg-secondary)] rounded-[3rem] border-2 border-dashed border-[var(--border)]">
                  <div className="text-7xl mb-6 grayscale opacity-30">🔍</div>
                  <h3 className="text-2xl font-black text-[var(--text-primary)] mb-2">Tidak Menemukan Apapun</h3>
                  <p className="text-[var(--text-muted)] font-medium">Coba gunakan kata kunci lain atau ubah filternya.</p>
                  <button onClick={() => { setSearchQuery(''); setSelectedGenre('all'); }} className="mt-8 text-primary font-black uppercase tracking-widest text-sm hover:underline">
                    Reset Semua Filter
                  </button>
                </div>)}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>);
}
function SortButton({ children, active, onClick }) {
    return (<button onClick={onClick} className={`flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-sm uppercase tracking-widest transition-all ${active
            ? 'bg-primary text-white shadow-lg md:shadow-xl shadow-primary/30'
            : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border)] hover:border-primary hover:text-primary'}`}>
      {children}
    </button>);
}
