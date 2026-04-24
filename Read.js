import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../lib/storage';
import { ChevronLeft, ChevronRight, Settings, Home, Sun, Moon, Minus, Plus, Share2, MessageCircle, Heart, Reply, Send, Maximize, X, Coffee, CloudMoon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
const DEFAULT_SETTINGS = {
    theme: 'dark',
    font: 'inter',
    fontSize: 18,
    width: 60,
    lineHeight: 1.8
};
const EMOJIS = ['🦁', '🦊', '🐼', '🐨', '🐯', '🐸', '🦄', '🐲', '🐧', '🦉', '🐱', '🐶'];
export default function Read() {
    const { novelId, chapterId } = useParams();
    const navigate = useNavigate();
    const [novel, setNovel] = useState(null);
    const [chapter, setChapter] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    // Enhanced Settings State
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('novelkita_reader_settings');
        try {
            return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
        }
        catch {
            return DEFAULT_SETTINGS;
        }
    });
    const [showSettings, setShowSettings] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const contentRef = useRef(null);
    // Sync settings to localStorage and body attributes
    useEffect(() => {
        localStorage.setItem('novelkita_reader_settings', JSON.stringify(settings));
        document.body.setAttribute('data-reader-theme', settings.theme);
        return () => {
            document.body.removeAttribute('data-reader-theme');
        };
    }, [settings]);
    // Handle Fullscreen
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
            setIsFullscreen(true);
        }
        else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };
    useEffect(() => {
        const fsHandler = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', fsHandler);
        return () => document.removeEventListener('fullscreenchange', fsHandler);
    }, []);
    useEffect(() => {
        if (novelId && chapterId) {
            const n = StorageService.getNovelById(parseInt(novelId));
            const ch = StorageService.getChapterById(parseInt(novelId), parseInt(chapterId));
            if (n && ch) {
                setNovel(n);
                setChapter(ch);
                const user = StorageService.getCurrentUser();
                setCurrentUser(user);
                // Load comments
                setComments(StorageService.getChapterComments(ch.id));
                // Mark as viewed
                ch.views += 1;
                n.views += 1;
                StorageService.saveNovel(n);
                // Save Progress
                StorageService.saveProgress({
                    user_id: user?.id || 0,
                    novel_id: n.id,
                    chapter_id: ch.id,
                    percentage: 0,
                    updated_at: new Date().toISOString()
                });
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    }, [novelId, chapterId]);
    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (totalHeight > 0) ? (window.scrollY / totalHeight) * 100 : 100;
            setScrollProgress(progress);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const handleAddComment = (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Silakan login untuk memberikan komentar');
            return;
        }
        if (!newComment.trim())
            return;
        const added = StorageService.addChapterComment(chapter.id, {
            chapterId: chapter.id,
            userId: currentUser.id,
            username: currentUser.username,
            avatar: EMOJIS[currentUser.id % EMOJIS.length],
            content: newComment
        });
        setComments([added, ...comments]);
        setNewComment('');
    };
    const handleAddReply = (parentId) => {
        if (!currentUser) {
            alert('Silakan login untuk membalas komentar');
            return;
        }
        if (!replyText.trim())
            return;
        const added = StorageService.addChapterReply(chapter.id, parentId, {
            chapterId: chapter.id,
            userId: currentUser.id,
            username: currentUser.username,
            avatar: EMOJIS[currentUser.id % EMOJIS.length],
            content: replyText
        });
        if (added) {
            setComments(StorageService.getChapterComments(chapter.id));
            setReplyText('');
            setReplyingTo(null);
        }
    };
    const handleToggleLike = (commentId) => {
        if (!currentUser) {
            alert('Silakan login untuk menyukai komentar');
            return;
        }
        if (StorageService.toggleChapterCommentLike(chapter.id, commentId, currentUser.id)) {
            setComments(StorageService.getChapterComments(chapter.id));
        }
    };
    if (!novel || !chapter)
        return null;
    const currentIndex = novel.chapters.findIndex(ch => ch.id === chapter.id);
    const prevChapter = currentIndex > 0 ? novel.chapters[currentIndex - 1] : null;
    const nextChapter = currentIndex < novel.chapters.length - 1 ? novel.chapters[currentIndex + 1] : null;
    return (<div className={`bg-[var(--bg-primary)] min-h-screen transition-colors duration-500 pb-32 font-inter ${isFullscreen ? 'is-fullscreen' : ''}`}>
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 z-[60] bg-[var(--border)] overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${scrollProgress}%` }} className="h-full bg-primary"/>
      </div>

      {/* Reading Tool Header */}
      {!isFullscreen && (<motion.div initial={{ y: -100 }} animate={{ y: 0 }} className="sticky top-16 z-40 bg-[var(--bg-primary)]/80 backdrop-blur-xl border-b border-[var(--border)] py-3 px-4 sm:px-6 lg:px-8 reading-header-controls">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link to={`/novel/${novel.id}`} className="flex items-center gap-2 text-[var(--text-muted)] hover:text-primary transition-all font-bold text-xs bg-[var(--bg-secondary)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
              <ChevronLeft size={16}/> <span className="hidden sm:inline">Kembali</span>
            </Link>
            <div className="text-center flex-1 mx-4">
              <h1 className="text-sm sm:text-base font-black text-[var(--text-primary)] line-clamp-1">{novel.title}</h1>
              <p className="text-[9px] font-bold text-primary tracking-[0.2em] uppercase mt-0.5 opacity-70">
                Bab {currentIndex + 1}: {chapter.title}
              </p>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
               <button onClick={toggleFullscreen} className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all" title="Fullscreen">
                  <Maximize size={18}/>
               </button>
               <button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-lg transition-all ${showSettings ? 'bg-primary text-white shadow-lg shadow-primary/30 rotate-90' : 'hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)]'}`}>
                <Settings size={18}/>
              </button>
            </div>
          </div>
        </motion.div>)}

      {/* Fullscreen Close Button */}
      {isFullscreen && (<button onClick={toggleFullscreen} className="fixed top-6 right-6 z-[70] p-4 bg-[var(--bg-secondary)]/50 backdrop-blur-lg border border-[var(--border)] rounded-full text-[var(--text-primary)] shadow-2xl hover:scale-110 transition-all opacity-30 hover:opacity-100">
           <X size={24}/>
        </button>)}

      {/* Main Reading Area */}
      <main className="reading-container mx-auto px-6 py-12 sm:py-20 lg:py-24 relative transition-all duration-300" style={{ maxWidth: isFullscreen ? '100%' : `${settings.width}%` }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mb-16 text-center">
            <span className="text-[10px] font-black text-primary tracking-[0.4em] uppercase mb-3 block opacity-50">Karya {novel.author_name}</span>
            <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-primary)] mb-6 leading-tight serif">{chapter.title}</h2>
            <div className="h-1 w-12 bg-primary mx-auto rounded-full mb-10 opacity-30"></div>
        </motion.div>

        <div ref={contentRef} className={`reading-content text-[var(--text-primary)] selection:bg-primary/20 transition-all duration-300 ${settings.font === 'georgia' ? 'font-georgia' :
            settings.font === 'comic' ? 'font-comic' : 'font-inter'}`} style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
            padding: isFullscreen ? '0 10%' : '0'
        }}>
          {chapter.content.split('\n').filter(p => p.trim()).map((para, i) => (<motion.p key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: "-50px" }} transition={{ delay: i * 0.05 }} className="mb-8">
              {para.trim()}
            </motion.p>))}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-20 pt-12 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-6">
          {prevChapter ? (<Link to={`/read/${novel.id}/${prevChapter.id}`} className="w-full sm:w-auto flex items-center justify-center gap-4 bg-[var(--bg-secondary)] px-8 py-4 rounded-2xl font-bold text-[var(--text-primary)] hover:border-primary border border-transparent transition-all group shadow-sm text-sm">
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> 
              <div className="text-left">
                <span className="block text-[8px] uppercase tracking-widest text-[var(--text-muted)] group-hover:text-primary transition-colors font-black">Sebelumnya</span>
                <span className="block truncate max-w-[150px]">{prevChapter.title}</span>
              </div>
            </Link>) : <div className="hidden sm:block w-[200px]"></div>}

          {nextChapter ? (<Link to={`/read/${novel.id}/${nextChapter.id}`} className="w-full sm:w-auto flex items-center justify-center gap-4 bg-primary px-10 py-4 rounded-2xl font-black text-white shadow-xl shadow-primary/40 hover:scale-[1.05] active:scale-95 transition-all group text-sm">
               <div className="text-right">
                <span className="block text-[8px] uppercase tracking-widest text-primary-light/80 font-black">Berikutnya</span>
                <span className="block truncate max-w-[150px]">{nextChapter.title}</span>
              </div>
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform"/>
            </Link>) : (<Link to={`/novel/${novel.id}`} className="w-full sm:w-auto flex items-center justify-center gap-3 bg-primary px-10 py-4 rounded-2xl font-black text-white hover:scale-105 transition-all shadow-lg">
              Selesai <Home size={18}/>
            </Link>)}
        </div>

        {/* Chapter Comments Section */}
        <section className="mt-24 border-t-2 border-[var(--border)] pt-16">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-3">
              Komentar Bab <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] tracking-[0.2em]">{comments.length}</span>
            </h3>
            <MessageCircle className="text-primary opacity-30"/>
          </div>

          <form onSubmit={handleAddComment} className="mb-12">
            <div className="relative group">
              <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Apa yang kamu pikirkan tentang bab ini?..." className="w-full p-5 md:p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl focus:outline-none focus:border-primary transition-all text-sm font-medium leading-relaxed resize-none min-h-[100px] shadow-inner"></textarea>
              <button type="submit" className="absolute bottom-4 right-4 p-2 bg-primary text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all">
                <Send size={18}/>
              </button>
            </div>
          </form>

          <div className="space-y-8">
            {comments.map((comment) => (<ChapterCommentItem key={comment.id} comment={comment} onLike={() => handleToggleLike(comment.id)} onReply={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)} isReplying={replyingTo === comment.id} replyText={replyText} setReplyText={setReplyText} onSendReply={() => handleAddReply(comment.id)} currentUser={currentUser} onSubLike={handleToggleLike}/>))}
            {comments.length === 0 && (<div className="text-center py-16 opacity-30">
                <span className="text-5xl block mb-4">💬</span>
                <p className="text-sm font-black uppercase tracking-widest text-[var(--text-muted)]">Belum ada komentar di sini.</p>
              </div>)}
          </div>
        </section>
      </main>

      {/* Floating Settings Tooltip (Enhanced) */}
      <AnimatePresence>
        {showSettings && (<>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSettings(false)} className="fixed inset-0 z-[100] bg-black/20 backdrop-blur-sm"/>
            <motion.div initial={{ opacity: 0, y: 100, x: '-50%', scale: 0.9 }} animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }} exit={{ opacity: 0, y: 100, x: '-50%', scale: 0.9 }} className="fixed bottom-8 left-1/2 z-[110] bg-[var(--bg-primary)] border border-[var(--border)] shadow-2xl rounded-[3rem] p-8 flex flex-col gap-8 w-[95%] max-w-[500px]">
              <div className="flex items-center justify-between">
                 <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Pengaturan Baca</h3>
                 <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-[var(--bg-secondary)] rounded-full transition-all text-[var(--text-muted)]"><X size={20}/></button>
              </div>

              {/* Tema Pilihan */}
              <div className="space-y-4">
                 <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-tight">Tema Baca</span>
                 <div className="grid grid-cols-4 gap-3">
                    {[
                { id: 'light', icon: <Sun size={18}/>, label: 'Light' },
                { id: 'dark', icon: <Moon size={18}/>, label: 'Dark' },
                { id: 'sepia', icon: <Coffee size={18}/>, label: 'Sepia' },
                { id: 'night', icon: <CloudMoon size={18}/>, label: 'Night' }
            ].map((t) => (<button key={t.id} onClick={() => setSettings({ ...settings, theme: t.id })} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${settings.theme === t.id ? 'border-primary bg-primary/5 text-primary' : 'border-transparent bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)]'}`}>
                        {t.icon}
                        <span className="text-[10px] font-bold">{t.label}</span>
                      </button>))}
                 </div>
              </div>

              {/* Font Pilihan */}
              <div className="space-y-4">
                 <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-tight">Jenis Huruf</span>
                 <div className="grid grid-cols-3 gap-3">
                    {[
                { id: 'inter', label: 'Inter', class: 'font-inter' },
                { id: 'georgia', label: 'Georgia', class: 'font-georgia' },
                { id: 'comic', label: 'Comic', class: 'font-comic' }
            ].map((f) => (<button key={f.id} onClick={() => setSettings({ ...settings, font: f.id })} className={`p-3 rounded-2xl border-2 transition-all text-xs font-black ${f.class} ${settings.font === f.id ? 'border-primary bg-primary/5 text-primary' : 'border-transparent bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)]'}`}>
                        {f.label}
                      </button>))}
                 </div>
              </div>

              {/* Sliders Pengaturan */}
              <div className="space-y-6">
                 {/* Font Size */}
                 <div className="space-y-3">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-tight">Ukuran Huruf ({settings.fontSize}px)</span>
                       <div className="flex items-center gap-2">
                          <button onClick={() => setSettings({ ...settings, fontSize: Math.max(12, settings.fontSize - 1) })} className="p-1 hover:text-primary transition-colors"><Minus size={14}/></button>
                          <button onClick={() => setSettings({ ...settings, fontSize: Math.min(32, settings.fontSize + 1) })} className="p-1 hover:text-primary transition-colors"><Plus size={14}/></button>
                       </div>
                    </div>
                    <input type="range" min="12" max="32" step="1" value={settings.fontSize} onChange={(e) => setSettings({ ...settings, fontSize: parseInt(e.target.value) })} className="w-full accent-primary bg-[var(--bg-secondary)] h-1.5 rounded-full appearance-none cursor-pointer"/>
                 </div>

                 {/* Width / Margin */}
                 <div className="space-y-3">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-tight">Lebar Teks ({settings.width}%)</span>
                    </div>
                    <input type="range" min="20" max="90" step="5" value={settings.width} onChange={(e) => setSettings({ ...settings, width: parseInt(e.target.value) })} className="w-full accent-primary bg-[var(--bg-secondary)] h-1.5 rounded-full appearance-none cursor-pointer"/>
                 </div>

                 {/* Line Height */}
                 <div className="space-y-3">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-tight">Jarak Baris ({settings.lineHeight})</span>
                    </div>
                    <input type="range" min="1.2" max="2.5" step="0.1" value={settings.lineHeight} onChange={(e) => setSettings({ ...settings, lineHeight: parseFloat(e.target.value) })} className="w-full accent-primary bg-[var(--bg-secondary)] h-1.5 rounded-full appearance-none cursor-pointer"/>
                 </div>
              </div>

              <div className="text-center pt-2">
                 <button onClick={() => setShowSettings(false)} className="bg-primary text-white font-black uppercase text-[10px] tracking-widest px-8 py-4 rounded-2xl shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all w-full">
                  Selesai Mengatur
                </button>
              </div>
            </motion.div>
          </>)}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-[100] sm:bottom-8 sm:right-8">
          <button className="w-12 h-12 sm:w-14 sm:h-14 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-full flex items-center justify-center text-[var(--text-primary)] shadow-xl hover:scale-110 active:scale-95 transition-all group">
             <Share2 size={20} className="group-hover:text-primary"/>
          </button>
      </div>
    </div>);
}
const ChapterCommentItem = ({ comment, onLike, onReply, isReplying, replyText, setReplyText, onSendReply, currentUser, onSubLike, isChild = false }) => {
    return (<motion.div initial={{ opacity: 0, x: isChild ? 20 : 0 }} animate={{ opacity: 1, x: isChild ? 0 : 0 }} className={`relative ${isChild ? 'ml-6 sm:ml-12 mt-4' : ''}`}>
      <div className={`p-5 md:p-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-sm hover:border-primary/20 transition-all ${isChild ? 'bg-[var(--bg-primary)]' : ''}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-[var(--bg-primary)] rounded-xl flex items-center justify-center text-xl shadow-inner border border-[var(--border)]">
            {comment.avatar}
          </div>
          <div className="flex-1">
            <h4 className="text-xs md:text-sm font-black text-[var(--text-primary)]">{comment.username}</h4>
            <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-tight">{new Date(comment.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        
        <p className="text-xs md:text-sm text-[var(--text-secondary)] font-medium leading-relaxed mb-4">
          {comment.content}
        </p>

        <div className="flex items-center gap-4">
          <button onClick={onLike} className={`flex items-center gap-1.5 text-[10px] md:text-xs font-black transition-all ${comment.likes > 0 ? 'text-pink-500' : 'text-[var(--text-muted)] hover:text-pink-500'}`}>
            <Heart size={14} className={comment.likes > 0 ? 'fill-pink-500' : ''}/>
            {comment.likes}
          </button>
          {!isChild && (<button onClick={onReply} className={`flex items-center gap-1.5 text-[10px] md:text-xs font-black text-[var(--text-muted)] hover:text-primary transition-all ${isReplying ? 'text-primary' : ''}`}>
              <Reply size={14}/>
              Balas
            </button>)}
        </div>
      </div>

      <AnimatePresence>
        {isReplying && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="ml-6 sm:ml-12 mt-4 overflow-hidden">
            <div className="relative group">
              <textarea value={replyText} onChange={(e) => setReplyText && setReplyText(e.target.value)} placeholder="Balas komentar ini..." className="w-full p-4 bg-[var(--bg-secondary)] border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-xs font-medium leading-relaxed resize-none min-h-[60px]"></textarea>
              <button onClick={onSendReply} className="absolute bottom-3 right-3 p-1.5 bg-primary text-white rounded-lg shadow-lg hover:scale-110 active:scale-95 transition-all">
                <Send size={14}/>
              </button>
            </div>
          </motion.div>)}
      </AnimatePresence>

      {comment.replies && comment.replies.length > 0 && (<div className="space-y-4">
          {comment.replies.map((reply) => (<ChapterCommentItem key={reply.id} comment={reply} onLike={() => onSubLike(reply.id)} isChild={true} currentUser={currentUser} onSubLike={onSubLike} onReply={onReply} isReplying={false} replyText={replyText} setReplyText={setReplyText} onSendReply={onSendReply}/>))}
        </div>)}
    </motion.div>);
};
