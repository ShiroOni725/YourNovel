import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { Star, Eye, Heart, BookOpen, Clock, ChevronRight, MessageCircle, Send, Trash2, Library, Globe, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import NovelCard from '../components/NovelCard';
export default function NovelDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [novel, setNovel] = useState(null);
    const [series, setSeries] = useState(null);
    const [universe, setUniverse] = useState(null);
    const [relatedNovels, setRelatedNovels] = useState([]);
    const [personalizedRecs, setPersonalizedRecs] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isFavorited, setIsFavorited] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [userRating, setUserRating] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    useEffect(() => {
        if (id) {
            const n = StorageService.getNovelById(parseInt(id));
            if (n) {
                setNovel(n);
                const user = StorageService.getCurrentUser();
                setCurrentUser(user);
                // Fetch Series info
                if (n.seriesId) {
                    const s = StorageService.getSeriesById(n.seriesId);
                    if (s) {
                        setSeries(s);
                        if (s.universeId) {
                            setUniverse(StorageService.getUniverseById(s.universeId) || null);
                        }
                    }
                }
                // Fetch Related Novels
                const allNovels = StorageService.getNovels().filter(novelItem => novelItem.id !== n.id && novelItem.status === 'published');
                let related = [];
                if (n.seriesId) {
                    related = allNovels.filter(novelItem => novelItem.seriesId === n.seriesId);
                }
                if (related.length === 0 && series?.universeId) {
                    const seriesInUniverse = StorageService.getSeries().filter(s => s.universeId === series.universeId).map(s => s.id);
                    related = allNovels.filter(novelItem => novelItem.seriesId && seriesInUniverse.includes(novelItem.seriesId));
                }
                setRelatedNovels(related.slice(0, 3));
                // Fetch Personalized Recommendations (Because you like this genre)
                const genreRecs = allNovels.filter(novelItem => novelItem.genre === n.genre &&
                    novelItem.rating >= 4 &&
                    !related.map(r => r.id).includes(novelItem.id)).sort((a, b) => b.rating - a.rating);
                setPersonalizedRecs(genreRecs.slice(0, 3));
                if (user) {
                    const favs = StorageService.getFavorites(user.id);
                    setIsFavorited(favs.includes(n.id));
                    const likes = StorageService.getLikes(user.id);
                    setIsLiked(likes.includes(n.id));
                    const rating = StorageService.getUserRating(user.id, n.id);
                    setUserRating(rating);
                }
                const c = StorageService.getComments(n.id);
                setComments(c.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
            }
        }
    }, [id, series?.universeId]);
    if (!novel)
        return null;
    const toggleFavorite = () => {
        if (!currentUser) {
            alert('Login dulu untuk menyimpan ke rak bacaan!');
            return;
        }
        if (isFavorited) {
            StorageService.removeFavorite(currentUser.id, novel.id);
            setIsFavorited(false);
        }
        else {
            StorageService.addFavorite(currentUser.id, novel.id);
            setIsFavorited(true);
        }
    };
    const toggleLike = () => {
        if (!currentUser) {
            alert('Login dulu untuk menyukai novel ini!');
            return;
        }
        const success = StorageService.toggleLike(currentUser.id, novel.id);
        if (success) {
            setIsLiked(!isLiked);
            const updatedNovel = StorageService.getNovelById(novel.id);
            if (updatedNovel)
                setNovel(updatedNovel);
        }
    };
    const handleRate = (rating) => {
        if (!currentUser) {
            alert('Login dulu untuk memberi rating!');
            return;
        }
        StorageService.setUserRating(currentUser.id, novel.id, rating);
        setUserRating(rating);
        const updatedNovel = StorageService.getNovelById(novel.id);
        if (updatedNovel)
            setNovel(updatedNovel);
        alert(`Terima kasih! Rating ${rating} bintang untuk "${novel.title}" ⭐`);
    };
    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Login dulu untuk berkomentar!');
            return;
        }
        if (!newComment.trim())
            return;
        const comment = StorageService.addComment({
            novel_id: novel.id,
            user_id: currentUser.id,
            username: currentUser.username,
            content: newComment
        });
        setComments([comment, ...comments]);
        setNewComment('');
    };
    const deleteComment = (commentId) => {
        if (confirm('Hapus komentar ini?')) {
            StorageService.deleteComment(novel.id, commentId);
            setComments(comments.filter(c => c.id !== commentId));
        }
    };
    const startReading = () => {
        if (novel.chapters.length > 0) {
            navigate(`/read/${novel.id}/${novel.chapters[0].id}`);
        }
    };
    const isAuthor = currentUser?.id === novel.author_id;
    return (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Info */}
      <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="bg-[var(--bg-secondary)] rounded-3xl md:rounded-[3rem] p-6 md:p-10 lg:p-16 border border-[var(--border)] shadow-xl mb-12 md:mb-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-primary/5 blur-[80px] md:blur-[100px] rounded-full -mr-32 -mt-32 md:-mr-48 md:-mt-48"></div>
        
        <div className="flex flex-col lg:flex-row gap-8 md:gap-16 relative z-10">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className="w-full lg:w-72 h-[350px] md:h-[480px] shrink-0 bg-primary rounded-2xl md:rounded-[2rem] flex items-center justify-center text-6xl md:text-8xl shadow-2xl relative overflow-hidden group">
            {novel.cover ? (<img src={novel.cover} alt={novel.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer"/>) : (<span>📖</span>)}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          </motion.div>

          <div className="flex-1 flex flex-col justify-center">
            <div className="mb-6 md:mb-10 text-center lg:text-left">
              <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-3xl md:text-5xl lg:text-7xl font-black text-[var(--text-primary)] mb-4 md:mb-6 leading-tight tracking-tight">
                {novel.title}
              </motion.h1>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <Link to={`/profile/${novel.author_id}`} className="inline-flex text-base md:text-xl font-bold text-primary hover:opacity-80 transition-all items-center gap-2">
                   <span className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-primary/20 flex items-center justify-center text-[10px] md:text-xs">✍️</span>
                   by {novel.author_name}
                </Link>
              </motion.div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 py-6 md:py-10 border-y border-[var(--border)] mb-6 md:mb-10">
              <StatItem value={novel.views} label="Views" icon={<Eye size={16} className="md:w-5 md:h-5"/>} delay={0.5}/>
              <StatItem value={novel.likes} label="Likes" icon={<Heart size={16} className="md:w-5 md:h-5"/>} delay={0.6}/>
              <StatItem value={novel.rating} label="Rating" icon={<Star size={16} className="md:w-5 md:h-5"/>} delay={0.7}/>
              <StatItem value={novel.chapters.length} label="Chapter" icon={<BookOpen size={16} className="md:w-5 md:h-5"/>} delay={0.8}/>
            </div>

            <div className="space-y-6 md:space-y-10">
              <p className="text-[var(--text-secondary)] leading-relaxed text-base md:text-xl font-medium opacity-80 serif text-center lg:text-left">
                {novel.description || 'Tidak ada deskripsi.'}
              </p>
              
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <span className="novel-genre-badge px-4 md:px-6 py-2 md:2.5 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest shadow-md">
                  {novel.genre}
                </span>
                <span className={`px-4 md:px-6 py-2 md:2.5 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest ${novel.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {novel.status}
                </span>
              </div>

              {/* Series & Universe Info */}
              {(series || universe) && (<div className="flex flex-col gap-3 py-6 border-t border-[var(--border)]">
                  {series && (<Link to={`/series/${series.id}`} className="flex items-center gap-3 group">
                      <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                        <Library size={18}/>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">📚 Bagian dari Series</p>
                        <h4 className="text-sm font-black text-[var(--text-primary)] group-hover:text-primary transition-colors">
                          {series.name} {novel.seriesOrder && <span className="text-primary opacity-50 ml-1"># Buku ke-{novel.seriesOrder}</span>}
                        </h4>
                      </div>
                    </Link>)}
                  {universe && (<div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Globe size={18}/>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">🌌 Bagian dari Universe</p>
                        <h4 className="text-sm font-black text-[var(--text-primary)]">
                          {universe.name}
                        </h4>
                      </div>
                    </div>)}
                </div>)}

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <motion.button whileTap={{ scale: 0.95 }} onClick={startReading} disabled={novel.chapters.length === 0} className={`btn-primary w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 rounded-xl text-sm md:text-base flex items-center justify-center gap-2 shadow-lg ${novel.chapters.length === 0 ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}>
                  <BookOpen size={18}/>
                  {novel.chapters.length > 0 ? 'Mulai Baca' : 'Belum Ada Bab'}
                </motion.button>
                <div className="flex gap-2 w-full sm:w-auto justify-center">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={toggleLike} className={`flex-1 sm:flex-none px-4 md:px-6 py-3 md:py-4 rounded-xl text-xs md:text-sm font-black flex items-center justify-center gap-2 transition-all ${isLiked
            ? 'bg-pink-50 text-pink-500 border border-pink-500'
            : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border)] hover:border-pink-500 hover:text-pink-500'}`}>
                    <Heart size={18} className={isLiked ? 'fill-pink-500' : ''}/>
                    <span>{novel.likes}</span>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={toggleFavorite} className={`flex-1 sm:flex-none px-4 md:px-6 py-3 md:py-4 rounded-xl text-xs md:text-sm font-black flex items-center justify-center gap-2 transition-all ${isFavorited
            ? 'bg-blue-50 text-blue-500 border border-blue-500'
            : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border)] hover:border-blue-500 hover:text-blue-500'}`}>
                    <Star size={18} className={isFavorited ? 'fill-blue-500' : ''}/>
                    <span>{isFavorited ? 'Rak' : 'Simpan'}</span>
                  </motion.button>
                </div>
              </div>

              {isAuthor && (<div className="pt-6">
                   <Link to={`/dashboard`} className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-black transition-all shadow-xl group inline-flex">
                    <span className="group-hover:rotate-12 transition-transform">⚙️</span> Kelola di Dashboard
                  </Link>
                </div>)}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 md:gap-20">
        {/* Chapter List */}
        <div className="lg:col-span-2 space-y-8 md:space-y-12">
          <div className="flex items-center justify-between pb-3 md:pb-4 border-b-2 border-[var(--border)]">
            <h2 className="text-2xl md:text-3xl font-black text-[var(--text-primary)]">Konten</h2>
            <span className="text-[10px] md:text-xs font-black text-primary tracking-[0.2em] md:tracking-[0.3em] uppercase bg-primary/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full">
              {novel.chapters.length} Bab
            </span>
          </div>

          <div className="space-y-3 md:space-y-4">
            {novel.chapters.length > 0 ? (novel.chapters.map((ch, idx) => (<motion.div key={ch.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                  <Link to={`/read/${novel.id}/${ch.id}`} className="flex items-center justify-between p-4 md:p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl md:rounded-[2rem] hover:border-primary hover:bg-primary/5 transition-all group relative overflow-hidden">
                    <div className="flex items-center gap-4 md:gap-8">
                      <span className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-[var(--bg-primary)] text-primary rounded-xl font-black group-hover:bg-primary group-hover:text-white transition-all shadow-inner text-base md:text-xl">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="text-base md:text-xl font-bold text-[var(--text-primary)] group-hover:text-primary transition-colors line-clamp-1">{ch.title}</h4>
                        <div className="flex items-center gap-3 md:gap-4 mt-1 md:mt-2">
                           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5 leading-none">
                              <Eye size={10} className="md:w-3 md:h-3"/> {ch.views}
                           </p>
                           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5 leading-none">
                              <Clock size={10} className="md:w-3 md:h-3"/> {new Date(ch.created_at).toLocaleDateString()}
                           </p>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-[var(--text-muted)] group-hover:text-primary group-hover:translate-x-1 md:group-hover:translate-x-2 transition-all"/>
                  </Link>
                </motion.div>))) : (<div className="text-center py-20 bg-[var(--bg-secondary)] rounded-[2.5rem] border-2 border-dashed border-[var(--border)]">
                <span className="text-5xl mb-4 block opacity-30">🐚</span>
                <p className="text-lg font-black text-[var(--text-muted)] mb-1 tracking-tight">Hening sepi di sini.</p>
                <p className="text-xs font-medium text-[var(--text-muted)] opacity-60">Penulis belum merilis satu kata pun.</p>
              </div>)}
          </div>
        </div>

        {/* Sidebar Info / Rating / Comments */}
        <div className="space-y-10 md:space-y-12">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="bg-[var(--bg-secondary)] p-8 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-[var(--border)] shadow-sm">
            <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] mb-6 md:mb-8 tracking-tight">Suara Pembaca</h3>
            <div className="flex gap-2 md:gap-3 mb-6">
              {[1, 2, 3, 4, 5].map(i => (<button key={i} onClick={() => handleRate(i)} className={`text-3xl md:text-4xl transition-all duration-300 hover:scale-110 ${i <= (userRating || 0) ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-gray-300 hover:text-yellow-200'}`}>
                  ★
                </button>))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="bg-[var(--bg-secondary)] p-8 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-[var(--border)] shadow-sm">
            <div className="flex items-center justify-between mb-6 md:mb-8">
               <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">Diskusi</h3>
               <MessageCircle size={20} className="text-primary opacity-50 md:w-6 md:h-6"/>
            </div>

            <form onSubmit={handleCommentSubmit} className="mb-8 md:mb-10">
               <div className="relative">
                  <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Tulis pendapatmu..." className="w-full p-4 md:p-5 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all text-xs md:text-sm font-medium leading-relaxed resize-none min-h-[80px] md:min-h-[100px]"></textarea>
                  <button type="submit" className="absolute bottom-3 right-3 p-1.5 md:p-2 bg-primary text-white rounded-lg md:rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all">
                    <Send size={16} className="md:w-[18px] md:h-[18px]"/>
                  </button>
               </div>
            </form>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 scrollbar-hide">
              <AnimatePresence>
                {comments.length > 0 ? (comments.map((c) => (<motion.div key={c.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl relative group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-black text-primary">{c.username}</span>
                        <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase">{new Date(c.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-[var(--text-primary)] font-medium leading-relaxed">{c.content}</p>
                      
                      {(currentUser?.id === c.user_id || currentUser?.id === novel.author_id) && (<button onClick={() => deleteComment(c.id)} className="absolute top-2 right-2 p-1.5 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 size={14}/>
                        </button>)}
                    </motion.div>))) : (<p className="text-center text-[var(--text-muted)] text-sm font-bold italic py-10 opacity-50">Belum ada diskusi.</p>)}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Related Novels */}
          {relatedNovels.length > 0 && (<motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="space-y-8">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 bg-[var(--bg-secondary)] rounded-xl flex items-center justify-center text-primary border border-[var(--border)]">
                    <Library size={20}/>
                 </div>
                 <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">Dalam Seri/Universe Ini</h3>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {relatedNovels.map(n => (<NovelCard key={n.id} novel={n}/>))}
              </div>
            </motion.section>)}

          {/* Personalized Genre Recs */}
          {personalizedRecs.length > 0 && (<motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="space-y-8">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 bg-[var(--bg-secondary)] rounded-xl flex items-center justify-center text-primary border border-[var(--border)]">
                    <Sparkles size={20}/>
                 </div>
                 <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">Karena kamu suka {novel.title}</h3>
              </div>
              <p className="text-xs font-medium text-[var(--text-muted)] -mt-4 ml-14">Novel serupa dengan genre {novel.genre} yang mungkin menarik hatimu:</p>
              <div className="grid grid-cols-1 gap-6">
                {personalizedRecs.map(n => (<NovelCard key={n.id} novel={n}/>))}
              </div>
            </motion.section>)}
        </div>
      </div>
    </motion.div>);
}
function StatItem({ value, label, icon, delay = 0 }) {
    return (<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="text-center group">
      <div className="flex items-center justify-center gap-2 text-[var(--text-muted)] mb-3 group-hover:text-primary transition-all">
        <span className="p-2 bg-[var(--bg-primary)] rounded-lg shadow-inner">{icon}</span>
        <span className="text-[9px] font-black uppercase tracking-[0.2em]">{label}</span>
      </div>
      <span className="text-3xl font-black text-[var(--text-primary)] tracking-tight">{value}</span>
    </motion.div>);
}
