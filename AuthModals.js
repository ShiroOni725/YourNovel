import React, { useState } from 'react';
import { StorageService } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
export default function AuthModals({ initialMode = 'login', onClose, onSuccess }) {
    const { login } = useAuth();
    const [mode, setMode] = useState(initialMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('reader');
    const handleLogin = (e) => {
        e.preventDefault();
        const users = StorageService.getUsers();
        const user = users.find(u => (u.email === email || u.username === email));
        if (user) {
            login(user);
            if (onSuccess)
                onSuccess(user);
            onClose();
        }
        else {
            alert('Email/username atau password salah');
        }
    };
    const handleRegister = (e) => {
        e.preventDefault();
        const users = StorageService.getUsers();
        if (users.find(u => u.username === username)) {
            alert('Username sudah digunakan');
            return;
        }
        if (users.find(u => u.email === email)) {
            alert('Email sudah terdaftar');
            return;
        }
        const newUser = {
            id: Math.max(0, ...users.map(u => u.id)) + 1,
            username,
            email,
            role,
            bio: ''
        };
        StorageService.saveUser(newUser);
        login(newUser);
        if (onSuccess)
            onSuccess(newUser);
        onClose();
    };
    return (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-[var(--bg-primary)] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-[var(--border)] my-auto">
        <div className="p-6 md:p-10">
          <div className="flex justify-between items-center mb-6 md:mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-[var(--text-primary)] tracking-tighter leading-none">
              {mode === 'login' ? 'Selamat Datang' : 'Buat Akun Baru'}
            </h2>
            <button onClick={onClose} className="p-2 md:p-3 bg-[var(--bg-tertiary)] rounded-xl md:rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all text-[var(--text-muted)]">
              <X size={20} className="md:w-6 md:h-6"/>
            </button>
          </div>

          {mode === 'login' ? (<form onSubmit={handleLogin} className="space-y-4 md:space-y-6">
              <div className="space-y-1.5 md:space-y-2">
                <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Email / Username</label>
                <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="arka_senja" className="w-full p-3.5 md:p-5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all font-medium text-sm md:text-base" required/>
              </div>
              <div className="space-y-1.5 md:space-y-2">
                <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full p-3.5 md:p-5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all font-medium text-sm md:text-base" required/>
              </div>
              <button type="submit" className="btn-primary w-full py-4 md:py-5 rounded-xl md:rounded-2xl text-base md:text-lg mt-2 shadow-xl shadow-primary/20">Masuk Sekarang</button>
              <p className="text-center text-sm font-bold text-[var(--text-muted)] pt-4">
                Belum bergabung? <button type="button" onClick={() => setMode('register')} className="text-primary font-black">Daftar Sekarang</button>
              </p>
            </form>) : (<form onSubmit={handleRegister} className="space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:space-y-2">
                  <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Username</label>
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="arka_senja" className="w-full p-3.5 md:p-5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all font-medium text-sm md:text-base" required/>
                </div>
                <div className="space-y-1.5 md:space-y-2">
                  <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="arka@novel.com" className="w-full p-3.5 md:p-5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all font-medium text-sm md:text-base" required/>
                </div>
              </div>
              <div className="space-y-1.5 md:space-y-2">
                <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full p-3.5 md:p-5 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl md:rounded-2xl focus:outline-none focus:border-primary transition-all font-medium text-sm md:text-base" required/>
              </div>
              <div className="space-y-2 md:space-y-3">
                <label className="text-[10px] md:text-xs font-black uppercase tracking-widest text-primary opacity-70">Daftar Sebagai</label>
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <RoleButton active={role === 'reader'} onClick={() => setRole('reader')} icon="📖" label="Pembaca"/>
                  <RoleButton active={role === 'author'} onClick={() => setRole('author')} icon="✍️" label="Penulis"/>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-4 md:py-5 rounded-xl md:rounded-2xl text-base md:text-lg mt-2 shadow-xl shadow-primary/20">Daftar Akun</button>
              <p className="text-center text-sm font-bold text-[var(--text-muted)] pt-4">
                Sudah punya akun? <button type="button" onClick={() => setMode('login')} className="text-primary font-black">Masuk</button>
              </p>
            </form>)}
        </div>
      </motion.div>
    </motion.div>);
}
function RoleButton({ active, onClick, icon, label }) {
    return (<button type="button" onClick={onClick} className={`p-4 md:p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${active
            ? 'border-primary bg-primary/5 text-primary'
            : 'border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-muted)] hover:border-primary/50'}`}>
      <span className="text-2xl">{icon}</span>
      <span className="text-[10px] font-black uppercase tracking-widest leading-none">{label}</span>
    </button>);
}
