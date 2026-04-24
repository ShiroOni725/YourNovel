import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import NovelCard from '../components/NovelCard';
import { User as UserIcon, Mail, Book, PenTool, Hash, Save, Camera, Sparkles, Activity, Library, Globe } from 'lucide-react';
import { motion } from 'motion/react';
export default function Profile() {
    const { userId } = useParams();
    const [user, setUser] = useState(null);
    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [myNovels, setMyNovels] = useState([]);
    const [mySeries, setMySeries] = useState([]);
    const [myUniverses, setMyUniverses] = useState([]);
    const [activeTab, setActiveTab] = useState('novels');
    const [favoriteGenres, setFavoriteGenres] = useState([]);
    const genres = ['Fantasi', 'Romansa', 'Misteri', 'Horor', 'Aksi', 'Sci-Fi'];
    useEffect(() => {
        const currentUser = StorageService.getCurrentUser();
        let profileUser = null;
        if (userId) {
            profileUser = StorageService.getUsers().find(u => u.id === parseInt(userId)) || null;
            setIsOwnProfile(currentUser?.id === parseInt(userId));
        }
        else {
            profileUser = currentUser;
            setIsOwnProfile(true);
        }
        if (profileUser) {
            setUser(profileUser);
            setUsername(profileUser.username);
            setBio(profileUser.bio || '');
            const prefs = StorageService.getUserPreferences(profileUser.id);
            setFavoriteGenres(prefs.favoriteGenres);
            const novels = StorageService.getNovels().filter(n => n.author_id === profileUser.id && (isOwnProfile || n.status === 'published'));
            setMyNovels(novels);
            setMySeries(StorageService.getSeries().filter(s => s.authorId === profileUser.id));
            setMyUniverses(StorageService.getUniverses().filter(u => u.authorId === profileUser.id));
        }
    }, [userId, isOwnProfile]);
    const handleUpdate = (e) => {
        e.preventDefault();
        if (user) {
            if (!username.trim()) {
                alert('Username tidak boleh kosong');
                return;
            }
            const updatedUser = { ...user, username, bio };
            StorageService.saveUser(updatedUser);
            StorageService.setCurrentUser(updatedUser);
            setUser(updatedUser);
            // Save genre preferences
            const prefs = StorageService.getUserPreferences(user.id);
            prefs.favoriteGenres = favoriteGenres;
            StorageService.saveUserPreferences(user.id, prefs);
            alert('Profil berhasil diperbarui!');
        }
    };
    const toggleGenre = (genre) => {
        setFavoriteGenres(prev => prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]);
    };
    const clearHistory = () => {
        if (user && confirm('Hapus semua riwayat like, dislike, dan preferensi?')) {
            StorageService.resetPreferences(user.id);
            setFavoriteGenres([]);
            alert('Riwayat dihapus.');
        }
    };
    if (!user)
        return null;
    return (<div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Settings */}
        <aside className="lg:w-80 shrink-0 order-2 lg:order-1">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-[var(--bg-secondary)] rounded-[2rem] p-8 border border-[var(--border)] shadow-sm sticky top-32">
             <div className="relative w-32 h-32 mx-auto mb-8 group">
                <div className="w-full h-full bg-gradient-to-br from-primary to-primary-dark text-white rounded-[2.5rem] flex items-center justify-center text-6xl font-black shadow-xl group-hover:scale-105 transition-transform duration-500">
                  {username ? username[0].toUpperCase() : user.username[0].toUpperCase()}
                </div>
                <button className="absolute bottom-1 right-1 p-3 bg-white border border-[var(--border)] rounded-xl text-primary shadow-xl hover:scale-110 transition-all">
                   <Camera size={20}/>
                </button>
             </div>

             <div className="text-center mb-8">
                <h2 className="text-2xl font-black text-[var(--text-primary)] mb-2 tracking-tight">{username || user.username}</h2>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] bg-primary text-white shadow-md">
                   {user.role === 'author' ? <PenTool size={12}/> : <Book size={12}/>} {user.role === 'author' ? 'Penulis' : 'Pembaca'}
                </div>
             </div>

             {isOwnProfile ? (<form onSubmit={handleUpdate} className="space-y-6">
                  <InputGroup label="Username" icon={<Hash size={16}/>}>
                     <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-5 py-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all font-bold text-base"/>
                  </InputGroup>
                  
                  <InputGroup label="Email" icon={<Mail size={16}/>}>
                     <input type="text" value={user.email} disabled className="w-full px-5 py-4 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl text-[var(--text-muted)] cursor-not-allowed text-xs font-bold"/>
                  </InputGroup>
  
                  <InputGroup label="Bio" icon={<UserIcon size={16}/>}>
                     <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tuliskan sedikit tentang jiwamu..." className="w-full px-5 py-4 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl focus:outline-none focus:border-primary transition-all min-h-[120px] font-medium text-[var(--text-primary)] leading-relaxed text-xs resize-none"></textarea>
                  </InputGroup>
  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-[var(--text-muted)] ml-2">
                      <div className="p-2 bg-[var(--bg-primary)] rounded-lg shadow-sm"><Sparkles size={16}/></div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Preferensi Genre</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {genres.map(genre => (<button key={genre} type="button" onClick={() => toggleGenre(genre)} className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border-2 transition-all ${favoriteGenres.includes(genre)
                    ? 'bg-primary border-primary text-white'
                    : 'bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-muted)]'}`}>
                          {genre}
                        </button>))}
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col gap-3">
                    <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-2 rounded-xl shadow-lg text-sm uppercase tracking-widest font-black">
                       <Save size={20}/> Simpan Profil
                    </button>
                    <button type="button" onClick={clearHistory} className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-red-500 hover:bg-red-50 rounded-xl transition-all border border-red-100">
                       Hapus Data Interaksi 🎯
                    </button>
                  </div>
               </form>) : (<div className="space-y-6">
                  <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--border)]">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Tentang Penulis</p>
                     <p className="text-sm font-medium text-[var(--text-secondary)] leading-relaxed">{bio || 'Penulis ini belum menuliskan bio.'}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                     <button className="btn-primary w-full py-4 text-xs font-black uppercase tracking-widest rounded-xl">Ikuti Penulis</button>
                     <button className="w-full py-4 text-xs font-black uppercase tracking-widest rounded-xl border border-[var(--border)] text-[var(--text-secondary)]">Kirim Pesan</button>
                  </div>
               </div>)}
          </motion.div>
        </aside>

        {/* Main Profile Feed */}
        <main className="flex-1 space-y-12 order-1 lg:order-2">
           <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-3 mb-8">
                 <div className="p-2.5 bg-primary/10 rounded-xl text-primary"><Sparkles size={20}/></div>
                 <h1 className="text-3xl lg:text-5xl font-black tracking-tighter text-[var(--text-primary)] italic serif">
                    {isOwnProfile ? 'Profil Saya' : `Profil ${user.username}`}
                 </h1>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-12">
                 <ProfileStat value={myNovels.length.toString()} label="Novel" icon="📚"/>
                 <ProfileStat value={mySeries.length.toString()} label="Series" icon="📖"/>
                 <ProfileStat value={myUniverses.length.toString()} label="Universe" icon="🌌"/>
                 <ProfileStat value="0" label="Hari Streak" icon="🔥"/>
              </div>

              {user.role === 'author' && (<div className="space-y-8">
                   {/* Tabs */}
                   <div className="flex gap-4 border-b border-[var(--border)]">
                      <TabButton active={activeTab === 'novels'} onClick={() => setActiveTab('novels')} icon={<Book size={16}/>}>Novel</TabButton>
                      <TabButton active={activeTab === 'series'} onClick={() => setActiveTab('series')} icon={<Library size={16}/>}>Series</TabButton>
                      <TabButton active={activeTab === 'universes'} onClick={() => setActiveTab('universes')} icon={<Globe size={16}/>}>Universe</TabButton>
                   </div>

                   {activeTab === 'novels' && (<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       {myNovels.length > 0 ? myNovels.map(novel => (<NovelCard key={novel.id} novel={novel}/>)) : (<EmptyState message="Belum ada novel yang dipublikasikan."/>)}
                     </div>)}

                   {activeTab === 'series' && (<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {mySeries.length > 0 ? mySeries.map(s => (<Link key={s.id} to={`/series/${s.id}`} className="p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[2rem] hover:border-primary transition-all group shadow-sm">
                           <h4 className="text-lg font-black text-[var(--text-primary)] group-hover:text-primary transition-colors mb-2">{s.name}</h4>
                           <p className="text-xs text-[var(--text-muted)] font-medium line-clamp-2 leading-relaxed">{s.description}</p>
                         </Link>)) : (<EmptyState message="Belum ada series."/>)}
                     </div>)}

                   {activeTab === 'universes' && (<div className="grid grid-cols-1 gap-6">
                       {myUniverses.length > 0 ? myUniverses.map(u => (<Link key={u.id} to={`/universe/${u.id}`} className="p-8 bg-indigo-600 rounded-[2.5rem] text-white hover:scale-[1.02] transition-all group relative overflow-hidden shadow-lg shadow-indigo-500/10">
                           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform"></div>
                           <h4 className="text-2xl font-black mb-2 tracking-tight">{u.name}</h4>
                           <p className="text-sm font-medium opacity-80 leading-relaxed mb-4 line-clamp-2">{u.description}</p>
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Shared Universe Project</span>
                         </Link>)) : (<EmptyState message="Belum ada universe."/>)}
                     </div>)}
                </div>)}

              <div className="mt-20 space-y-12">
                 <div className="flex items-center gap-3 bg-[var(--bg-secondary)] p-12 rounded-[3.5rem] border border-[var(--border)]">
                    <div className="w-1 negative bg-primary/20 self-stretch rounded-full"></div>
                    <div className="flex-1 pr-6">
                       <h3 className="text-xl font-black text-[var(--text-primary)] mb-2">Riwayat Jejak</h3>
                       <p className="text-[var(--text-muted)] font-medium text-sm leading-relaxed">Fitur aktivitas terbaru dan riwayat bacaan akan segera hadir untuk melengkapi perjalanan literasimu.</p>
                    </div>
                    <div className="w-20 h-20 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center text-primary/30">
                       <Activity size={32}/>
                    </div>
                 </div>
              </div>
           </motion.div>
        </main>
      </div>
    </div>);
}
function InputGroup({ label, icon, children }) {
    return (<div className="space-y-3">
       <div className="flex items-center gap-3 text-[var(--text-muted)] ml-2 transition-colors group-focus-within:text-primary">
          <div className="p-2 bg-[var(--bg-primary)] rounded-lg shadow-sm">{icon}</div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
       </div>
       {children}
    </div>);
}
function ProfileStat({ value, label, icon }) {
    return (<div className="bg-[var(--bg-secondary)] p-6 rounded-[2rem] border border-[var(--border)] text-center group hover:border-primary transition-all shadow-sm">
       <div className="text-2xl mb-2">{icon}</div>
       <div className="text-2xl font-black text-[var(--text-primary)] group-hover:text-primary transition-colors">{value}</div>
       <div className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">{label}</div>
    </div>);
}
function TabButton({ active, onClick, icon, children }) {
    return (<button onClick={onClick} className={`pb-4 px-2 text-sm font-black uppercase tracking-widest flex items-center gap-2 border-b-2 transition-all ${active ? 'border-primary text-primary' : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>
      {icon} {children}
    </button>);
}
function EmptyState({ message }) {
    return (<div className="col-span-full py-20 bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--border)] rounded-[2.5rem] text-center opacity-50">
       <p className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)]">{message}</p>
    </div>);
}
