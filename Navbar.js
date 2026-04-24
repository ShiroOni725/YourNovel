import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, Rocket, Sparkles, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SettingsModal from './SettingsModal';
export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, openLogin, openRegister } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('novelkita_theme') || 'dark');
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('novelkita_theme', theme);
    }, [theme]);
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);
    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };
    const handleLogoutWithRedirect = () => {
        logout();
        navigate('/');
    };
    const isActive = (path) => location.pathname === path;
    return (<nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${scrolled ? 'py-2' : 'py-3'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`glass gpu rounded-[1.25rem] md:rounded-[1.5rem] px-3 md:px-6 py-1.5 md:py-2 flex items-center justify-between shadow-xl transition-all duration-500 ${scrolled ? 'border-primary/20 shadow-primary/5 bg-[var(--bg-primary)]/80' : 'bg-transparent border-transparent shadow-none'}`}>
          <Link to={user ? "/home" : "/"} className="flex items-center gap-2 group">
            <div className="w-7 h-7 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform duration-500">
               <Sparkles size={14} className="md:w-4 md:h-4"/>
            </div>
            <span className="text-lg md:text-xl font-black text-[var(--text-primary)] tracking-tighter">NovelKita</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/home" active={isActive('/home')}>Jelajahi</NavLink>
            <NavLink to="/series" active={isActive('/series')}>Series</NavLink>
            <NavLink to="/universe" active={isActive('/universe')}>Universe</NavLink>
            {user && (<>
                <NavLink to="/favorites" active={isActive('/favorites')}>Rak Bacaan</NavLink>
                {user.role === 'author' && <NavLink to="/dashboard" active={isActive('/dashboard')}>Dashboard</NavLink>}
                <NavLink to="/profile" active={isActive('/profile')}>Profil</NavLink>
              </>)}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button onClick={() => setIsSettingsOpen(true)} className="p-2.5 bg-[var(--bg-tertiary)] rounded-xl hover:bg-primary/10 hover:text-primary transition-all text-[var(--text-secondary)]" title="Pengaturan">
              <Settings size={18}/>
            </button>

            {user ? (<div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-3 px-4 py-1.5 rounded-2xl hover:bg-primary/5 transition-all group">
                   <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary leading-none mb-1 opacity-70">Authenticated</p>
                      <p className="text-sm font-black text-[var(--text-primary)] leading-none">{user.username}</p>
                   </div>
                   <div className="w-9 h-9 bg-[var(--bg-tertiary)] rounded-xl flex items-center justify-center text-primary font-black border border-primary/10 group-hover:scale-110 transition-transform">
                     {user.username[0].toUpperCase()}
                   </div>
                </Link>
                <button onClick={handleLogoutWithRedirect} className="p-3 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-50 transition-all rounded-xl" title="Logout">
                  <LogOut size={20}/>
                </button>
              </div>) : (<div className="flex items-center gap-3">
                <button onClick={openLogin} className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-[var(--text-primary)] hover:text-primary transition-all">
                  Masuk
                </button>
                <button onClick={openRegister} className="btn-primary px-8 py-3 rounded-2xl flex items-center gap-2 text-xs">
                  Daftar <Rocket size={16}/>
                </button>
              </div>)}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
              <Settings size={20}/>
            </button>
            {!user && (<button onClick={openLogin} className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 rounded-xl">
                Masuk
              </button>)}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
              {isMenuOpen ? <X size={24}/> : <Menu size={24}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (<motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="md:hidden absolute top-full left-0 w-full px-4 py-4">
            <div className="glass rounded-[2rem] p-6 shadow-2xl border border-primary/10 space-y-4 bg-[var(--bg-primary)]/95">
              <MobileNavLink to="/home" onClick={() => setIsMenuOpen(false)}>Jelajahi Novel</MobileNavLink>
              <MobileNavLink to="/series" onClick={() => setIsMenuOpen(false)}>Koleksi Series</MobileNavLink>
              <MobileNavLink to="/universe" onClick={() => setIsMenuOpen(false)}>Shared Universe</MobileNavLink>
              {user ? (<>
                  <MobileNavLink to="/favorites" onClick={() => setIsMenuOpen(false)}>Rak Bacaan</MobileNavLink>
                  {user.role === 'author' && <MobileNavLink to="/dashboard" onClick={() => setIsMenuOpen(false)}>Dashboard</MobileNavLink>}
                  <MobileNavLink to="/profile" onClick={() => setIsMenuOpen(false)}>Profil Saya</MobileNavLink>
                  <div className="pt-4 border-t border-[var(--border)]">
                    <button onClick={handleLogoutWithRedirect} className="w-full flex items-center justify-center gap-3 p-4 text-red-500 font-black uppercase text-xs tracking-widest bg-red-50 rounded-2xl">
                      Keluar <LogOut size={18}/>
                    </button>
                  </div>
                </>) : (<div className="flex flex-col gap-3 pt-4 border-t border-[var(--border)]">
                   <button onClick={() => { openLogin(); setIsMenuOpen(false); }} className="w-full p-4 rounded-xl border border-[var(--border)] text-sm font-black uppercase tracking-widest text-[var(--text-primary)]">
                    Masuk Akun
                  </button>
                  <button onClick={() => { openRegister(); setIsMenuOpen(false); }} className="w-full btn-primary p-4 rounded-xl flex items-center justify-center gap-3 text-sm">
                    Daftar Sekarang <Rocket size={18}/>
                  </button>
                </div>)}
            </div>
          </motion.div>)}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (<SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} theme={theme} onThemeToggle={toggleTheme}/>)}
      </AnimatePresence>
    </nav>);
}
function NavLink({ to, children, active }) {
    return (<Link to={to} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all relative group ${active ? 'text-primary' : 'text-[var(--text-secondary)] hover:text-primary'}`}>
      {children}
      {active && (<motion.div layoutId="nav-active" className="absolute inset-0 bg-primary/5 rounded-2xl -z-10" transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}/>)}
      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full transition-all duration-300 ${active ? 'opacity-100' : 'opacity-0 scale-0'}`}></div>
    </Link>);
}
function MobileNavLink({ to, children, onClick }) {
    return (<Link to={to} onClick={onClick} className="block p-3 text-lg font-black text-[var(--text-primary)] hover:text-primary transition-all border-b border-[var(--border)] last:border-0">
      {children}
    </Link>);
}
