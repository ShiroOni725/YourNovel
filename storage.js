import { INITIAL_USERS, INITIAL_NOVELS, INITIAL_SERIES, INITIAL_UNIVERSES } from './mockData';
const USERS_KEY = 'novelkita_users';
const NOVELS_KEY = 'novelkita_novels';
const SERIES_KEY = 'novelkita_series';
const UNIVERSE_KEY = 'novelkita_universe';
const CURRENT_USER_KEY = 'novelkita_currentUser';
const FAVORITES_KEY_PREFIX = 'favorites_';
export const StorageService = {
    // Users
    getUsers: () => {
        const data = localStorage.getItem(USERS_KEY);
        if (!data) {
            localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
            return INITIAL_USERS;
        }
        return JSON.parse(data);
    },
    saveUser: (user) => {
        const users = StorageService.getUsers();
        const index = users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            users[index] = user;
        }
        else {
            users.push(user);
        }
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    },
    // Auth
    getCurrentUser: () => {
        const data = localStorage.getItem(CURRENT_USER_KEY);
        return data ? JSON.parse(data) : null;
    },
    setCurrentUser: (user) => {
        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        }
        else {
            localStorage.removeItem(CURRENT_USER_KEY);
        }
    },
    // Novels
    getNovels: () => {
        const data = localStorage.getItem(NOVELS_KEY);
        if (!data) {
            localStorage.setItem(NOVELS_KEY, JSON.stringify(INITIAL_NOVELS));
            return INITIAL_NOVELS;
        }
        return JSON.parse(data);
    },
    getNovelById: (id) => {
        return StorageService.getNovels().find(n => n.id === id);
    },
    saveNovel: (novel) => {
        const novels = StorageService.getNovels();
        const index = novels.findIndex(n => n.id === novel.id);
        if (index !== -1) {
            novels[index] = novel;
        }
        else {
            novels.push(novel);
        }
        localStorage.setItem(NOVELS_KEY, JSON.stringify(novels));
    },
    deleteNovel: (id) => {
        const novels = StorageService.getNovels().filter(n => n.id !== id);
        localStorage.setItem(NOVELS_KEY, JSON.stringify(novels));
    },
    // Chapters
    getChapterById: (novelId, chapterId) => {
        const novel = StorageService.getNovelById(novelId);
        return novel?.chapters.find(ch => ch.id === chapterId);
    },
    // Likes
    getLikes: (userId) => {
        const data = localStorage.getItem(`likes_${userId}`);
        return data ? JSON.parse(data) : [];
    },
    toggleLike: (userId, novelId) => {
        const likes = StorageService.getLikes(userId);
        const novels = StorageService.getNovels();
        const novelIndex = novels.findIndex(n => n.id === novelId);
        if (novelIndex === -1)
            return false;
        if (likes.includes(novelId)) {
            const newLikes = likes.filter(id => id !== novelId);
            localStorage.setItem(`likes_${userId}`, JSON.stringify(newLikes));
            novels[novelIndex].likes = Math.max(0, (novels[novelIndex].likes || 0) - 1);
        }
        else {
            likes.push(novelId);
            localStorage.setItem(`likes_${userId}`, JSON.stringify(likes));
            novels[novelIndex].likes = (novels[novelIndex].likes || 0) + 1;
        }
        localStorage.setItem(NOVELS_KEY, JSON.stringify(novels));
        return true;
    },
    // Ratings
    getUserRating: (userId, novelId) => {
        const data = localStorage.getItem(`rating_${novelId}_${userId}`);
        return data ? parseInt(data) : null;
    },
    setUserRating: (userId, novelId, rating) => {
        localStorage.setItem(`rating_${novelId}_${userId}`, rating.toString());
        // Update average rating (mock logic)
        const novels = StorageService.getNovels();
        const index = novels.findIndex(n => n.id === novelId);
        if (index !== -1) {
            novels[index].rating = parseFloat(((novels[index].rating * 10 + rating) / 11).toFixed(1));
            localStorage.setItem(NOVELS_KEY, JSON.stringify(novels));
        }
    },
    // Comments
    getComments: (novelId) => {
        const data = localStorage.getItem(`comments_${novelId}`);
        return data ? JSON.parse(data) : [];
    },
    addComment: (comment) => {
        const comments = StorageService.getComments(comment.novel_id);
        const newComment = {
            ...comment,
            id: Date.now(),
            created_at: new Date().toISOString()
        };
        comments.push(newComment);
        localStorage.setItem(`comments_${comment.novel_id}`, JSON.stringify(comments));
        return newComment;
    },
    deleteComment: (novelId, commentId) => {
        const comments = StorageService.getComments(novelId).filter(c => c.id !== commentId);
        localStorage.setItem(`comments_${novelId}`, JSON.stringify(comments));
    },
    // Reading Progress
    saveProgress: (progress) => {
        const allProgress = StorageService.getAllProgress(progress.novel_id);
        const index = allProgress.findIndex(p => p.novel_id === progress.novel_id && p.user_id === progress.user_id);
        if (index !== -1) {
            allProgress[index] = progress;
        }
        else {
            allProgress.push(progress);
        }
        localStorage.setItem(`progress_${progress.novel_id}`, JSON.stringify(allProgress));
    },
    getAllProgress: (novelId) => {
        const data = localStorage.getItem(`progress_${novelId}`);
        return data ? JSON.parse(data) : [];
    },
    getProgress: (userId, novelId) => {
        const allProgress = StorageService.getAllProgress(novelId);
        return allProgress.find(p => p.user_id === userId) || null;
    },
    // Favorites
    getFavorites: (userId) => {
        const data = localStorage.getItem(`${FAVORITES_KEY_PREFIX}${userId}`);
        return data ? JSON.parse(data) : [];
    },
    addFavorite: (userId, novelId) => {
        const favorites = StorageService.getFavorites(userId);
        if (!favorites.includes(novelId)) {
            favorites.push(novelId);
            localStorage.setItem(`${FAVORITES_KEY_PREFIX}${userId}`, JSON.stringify(favorites));
        }
    },
    removeFavorite: (userId, novelId) => {
        const favorites = StorageService.getFavorites(userId).filter(id => id !== novelId);
        localStorage.setItem(`${FAVORITES_KEY_PREFIX}${userId}`, JSON.stringify(favorites));
    },
    // Chapter Comments
    getChapterComments: (chapterId) => {
        const data = localStorage.getItem(`chapter_comments_${chapterId}`);
        return data ? JSON.parse(data) : [];
    },
    addChapterComment: (chapterId, comment) => {
        const comments = StorageService.getChapterComments(chapterId);
        const newComment = {
            ...comment,
            id: Date.now(),
            chapterId,
            createdAt: new Date().toISOString(),
            likes: 0,
            replies: []
        };
        comments.unshift(newComment); // Newest first
        localStorage.setItem(`chapter_comments_${chapterId}`, JSON.stringify(comments));
        return newComment;
    },
    addChapterReply: (chapterId, parentId, reply) => {
        const comments = StorageService.getChapterComments(chapterId);
        const parentComment = comments.find(c => c.id === parentId);
        if (parentComment) {
            const newReply = {
                ...reply,
                id: Date.now(),
                chapterId,
                createdAt: new Date().toISOString(),
                likes: 0,
                replies: []
            };
            parentComment.replies.push(newReply);
            localStorage.setItem(`chapter_comments_${chapterId}`, JSON.stringify(comments));
            return newReply;
        }
        return null;
    },
    toggleChapterCommentLike: (chapterId, commentId, userId) => {
        const comments = StorageService.getChapterComments(chapterId);
        const key = `chapter_comment_like_${commentId}_${userId}`;
        const alreadyLiked = localStorage.getItem(key);
        const updateLikes = (commentList) => {
            for (const c of commentList) {
                if (c.id === commentId) {
                    if (alreadyLiked) {
                        c.likes = Math.max(0, c.likes - 1);
                        localStorage.removeItem(key);
                    }
                    else {
                        c.likes += 1;
                        localStorage.setItem(key, 'true');
                    }
                    return true;
                }
                if (c.replies.length > 0 && updateLikes(c.replies))
                    return true;
            }
            return false;
        };
        if (updateLikes(comments)) {
            localStorage.setItem(`chapter_comments_${chapterId}`, JSON.stringify(comments));
            return true;
        }
        return false;
    },
    // Series
    getSeries: () => {
        const data = localStorage.getItem(SERIES_KEY);
        if (!data) {
            localStorage.setItem(SERIES_KEY, JSON.stringify(INITIAL_SERIES));
            return INITIAL_SERIES;
        }
        return JSON.parse(data);
    },
    getSeriesById: (id) => {
        return StorageService.getSeries().find(s => s.id === id);
    },
    saveSeries: (series) => {
        const list = StorageService.getSeries();
        const index = list.findIndex(s => s.id === series.id);
        if (index !== -1) {
            list[index] = series;
        }
        else {
            list.push(series);
        }
        localStorage.setItem(SERIES_KEY, JSON.stringify(list));
    },
    deleteSeries: (id) => {
        const list = StorageService.getSeries().filter(s => s.id !== id);
        localStorage.setItem(SERIES_KEY, JSON.stringify(list));
        // Cleanup novels
        const novels = StorageService.getNovels();
        novels.forEach(n => {
            if (n.seriesId === id) {
                delete n.seriesId;
                delete n.seriesOrder;
            }
        });
        localStorage.setItem(NOVELS_KEY, JSON.stringify(novels));
    },
    // Universe
    getUniverses: () => {
        const data = localStorage.getItem(UNIVERSE_KEY);
        if (!data) {
            localStorage.setItem(UNIVERSE_KEY, JSON.stringify(INITIAL_UNIVERSES));
            return INITIAL_UNIVERSES;
        }
        return JSON.parse(data);
    },
    getUniverseById: (id) => {
        return StorageService.getUniverses().find(u => u.id === id);
    },
    saveUniverse: (universe) => {
        const list = StorageService.getUniverses();
        const index = list.findIndex(u => u.id === universe.id);
        if (index !== -1) {
            list[index] = universe;
        }
        else {
            list.push(universe);
        }
        localStorage.setItem(UNIVERSE_KEY, JSON.stringify(list));
    },
    deleteUniverse: (id) => {
        const list = StorageService.getUniverses().filter(u => u.id !== id);
        localStorage.setItem(UNIVERSE_KEY, JSON.stringify(list));
        // Cleanup series
        const seriesList = StorageService.getSeries();
        seriesList.forEach(s => {
            if (s.universeId === id) {
                delete s.universeId;
            }
        });
        localStorage.setItem(SERIES_KEY, JSON.stringify(seriesList));
    },
    // Personalized Feed Preferences
    getUserPreferences: (userId) => {
        const data = localStorage.getItem(`user_preferences_${userId}`);
        return data ? JSON.parse(data) : { favoriteGenres: [], likedNovelIds: [], dislikedNovelIds: [] };
    },
    saveUserPreferences: (userId, prefs) => {
        localStorage.setItem(`user_preferences_${userId}`, JSON.stringify(prefs));
    },
    recordInteraction: (userId, novelId, type) => {
        const prefs = StorageService.getUserPreferences(userId);
        if (type === 'like') {
            if (!prefs.likedNovelIds.includes(novelId)) {
                prefs.likedNovelIds.push(novelId);
                prefs.dislikedNovelIds = prefs.dislikedNovelIds.filter(id => id !== novelId);
            }
        }
        else {
            if (!prefs.dislikedNovelIds.includes(novelId)) {
                prefs.dislikedNovelIds.push(novelId);
                prefs.likedNovelIds = prefs.likedNovelIds.filter(id => id !== novelId);
            }
        }
        StorageService.saveUserPreferences(userId, prefs);
    },
    resetPreferences: (userId) => {
        localStorage.removeItem(`user_preferences_${userId}`);
    }
};
