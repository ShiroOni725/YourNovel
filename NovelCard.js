import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Eye, Heart, ArrowUpRight, ThumbsUp, ThumbsDown } from 'lucide-react';
import { motion } from 'motion/react';
import { StorageService } from '../lib/storage';
const NovelCard = ({ novel, onInteraction }) => {
    const user = StorageService.getCurrentUser();
    const prefs = user ? StorageService.getUserPreferences(user.id) : null;
    const isLiked = prefs?.likedNovelIds.includes(novel.id);
    const isDisliked = prefs?.dislikedNovelIds.includes(novel.id);
    const handleInteract = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            alert('Silakan login terlebih dahulu untuk berinteraksi.');
            return;
        }
        StorageService.recordInteraction(user.id, novel.id, type);
        if (onInteraction)
            onInteraction();
    };
    return (<motion.div whileHover={{ y: -8 }} className="novel-card gpu group bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[1.5rem] md:rounded-[2rem] overflow-hidden flex flex-col h-full shadow-lg hover:shadow-xl transition-all duration-500">
      <Link to={`/novel/${novel.id}`} className="block relative aspect-[3/4] overflow-hidden">
        {novel.cover ? (<img src={novel.cover} alt={novel.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer"/>) : (<div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-4xl group-hover:bg-primary/30 transition-colors">
            📖
          </div>)}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4">
           <span className="text-white font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2">
             Detail <ArrowUpRight size={14}/>
           </span>
        </div>
        <div className="absolute top-3 right-3 z-10">
           <div className="bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-primary shadow-md">
              {novel.genre}
           </div>
        </div>
      </Link>

      <div className="p-5 md:p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1 text-yellow-500 font-extrabold text-xs">
            <Star size={14} className="fill-yellow-500"/>
            <span>{novel.rating || '0'}</span>
          </div>
          <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5"><Eye size={10}/> {novel.views}</span>
            <span className="flex items-center gap-1.5"><Heart size={10}/> {novel.likes}</span>
          </div>
        </div>

        <Link to={`/novel/${novel.id}`} className="block group/title mb-2">
          <h3 className="text-lg md:text-xl font-black text-[var(--text-primary)] line-clamp-2 leading-tight tracking-tight group-hover/title:text-primary transition-colors">
            {novel.title}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--border)]">
          <p className="text-[10px] font-bold text-[var(--text-muted)] overflow-hidden text-ellipsis whitespace-nowrap">
            by <span className="text-[var(--text-secondary)]">{novel.author_name}</span>
          </p>
          <div className="flex items-center gap-1">
            <button onClick={(e) => handleInteract(e, 'like')} className={`p-1.5 rounded-lg transition-all ${isLiked ? 'bg-green-500 text-white shadow-lg' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-green-500'}`} title="Suka">
              <ThumbsUp size={12}/>
            </button>
            <button onClick={(e) => handleInteract(e, 'dislike')} className={`p-1.5 rounded-lg transition-all ${isDisliked ? 'bg-red-500 text-white shadow-lg' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-red-500'}`} title="Tidak Suka">
              <ThumbsDown size={12}/>
            </button>
          </div>
        </div>
      </div>
    </motion.div>);
};
export default NovelCard;
