import React, { createContext, useContext, useState } from 'react';
import { StorageService } from '../lib/storage';

const AuthContext = createContext(undefined);

const ANIM_KEY = 'nk_login_anim_shown';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const existing = StorageService.getCurrentUser();
        if (existing) sessionStorage.setItem(ANIM_KEY, '1');
        return existing;
    });
    const [showAuth, setShowAuth] = useState(null);
    const [loginAnimationUser, setLoginAnimationUser] = useState(null);

    const login = (userData) => {
        StorageService.setCurrentUser(userData);
        setUser(userData);
        setShowAuth(null);

        const alreadyShown = sessionStorage.getItem(ANIM_KEY);
        if (!alreadyShown) {
            setLoginAnimationUser(userData);
        }
    };
    const logout = () => {
        StorageService.setCurrentUser(null);
        setUser(null);
        sessionStorage.removeItem(ANIM_KEY);
    };
    const openLogin = () => setShowAuth('login');
    const openRegister = () => setShowAuth('register');
    const closeAuth = () => setShowAuth(null);
    const clearLoginAnimation = () => {
        sessionStorage.setItem(ANIM_KEY, '1');
        setLoginAnimationUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            showAuth,
            openLogin,
            openRegister,
            closeAuth,
            loginAnimationUser,
            clearLoginAnimation,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
