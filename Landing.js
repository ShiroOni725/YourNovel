import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Users, BookOpen, PenTool, Rocket, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
export default function Landing() {
    const navigate = useNavigate();
    const { openRegister, openLogin } = useAuth();
    return (<div className="min-h-screen bg-[var(--bg-primary)] overflow-hidden flex flex-col">
      {/* Animated Background Orbs - Simplified for Mobile performance */}
      <div className="absolute top-0 right-0 w-[400px] md:w-[800px] h-[400px] md:h-[800px] bg-primary/5 rounded-full blur-[80px] md:blur-[120px] -translate-y-1/2 translate-x-1/2 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-primary/10 rounded-full blur-[60px] md:blur-[100px] translate-y-1/2 -translate-x-1/2 -z-10"></div>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-40 md:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-[10px] md:text-xs font-black uppercase tracking-[0.2em] mb-6 md:mb-8 shadow-sm">
               <Sparkles size={12} className="md:w-3.5 md:h-3.5"/> Dipercaya Penulis Nusantara
            </motion.div>
            
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-3xl md:text-5xl lg:text-7xl font-black text-[var(--text-primary)] mb-4 md:mb-6 tracking-tighter leading-[1.1] display">
              Wujudkan Dunia <br /> <span className="text-primary italic serif">Imajinasimu</span> Disini
            </motion.h1>
            
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-sm md:text-lg lg:text-xl text-[var(--text-secondary)] mb-8 md:mb-12 max-w-xl mx-auto leading-relaxed font-medium opacity-70 px-4">
              Platform literasi digital premium untuk penulis berbakat dan pembaca setia. Tulis, Publikasikan, dan Terinspirasi.
            </motion.p>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 px-4">
              <button onClick={openRegister} className="btn-primary text-sm md:text-lg px-8 py-3.5 md:py-4.5 rounded-xl md:rounded-2xl flex items-center justify-center gap-2 shadow-xl">
                Mulai Menulis <Rocket size={18}/>
              </button>
              <button onClick={() => navigate('/home')} className="bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border)] font-black uppercase text-[10px] px-8 py-3.5 md:py-4.5 rounded-xl md:rounded-2xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2">
                Jelajahi Novel <ArrowRight size={18}/>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between mb-10 md:mb-16 gap-6 text-center lg:text-left">
            <div>
              <h2 className="text-3xl md:text-5xl font-black text-[var(--text-primary)] tracking-tighter mb-3">Kenapa <span className="text-primary italic serif text-4xl md:text-5xl">NovelKita?</span></h2>
              <p className="text-sm md:text-base text-[var(--text-secondary)] font-medium max-w-xl opacity-70">Kami membangun ekosistem terbaik untuk perkembangan literasi nasional.</p>
            </div>
            <button onClick={openRegister} className="text-primary font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2 hover:gap-4 transition-all">
              Gabung Sekarang <ArrowRight size={16}/>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <FeatureCard icon={<PenTool size={24}/>} title="Editor Premium" desc="Nikmati pengalaman menulis yang fokus dengan fitur autosave cerdas."/>
            <FeatureCard icon={<Users size={24}/>} title="Komunitas Loyal" desc="Bangun basis penggemar dan dapatkan dukungan langsung dari pembaca."/>
            <FeatureCard icon={<BookOpen size={24}/>} title="Pengalaman Baca" desc="Mode baca yang personalisasi: font, ukuran, hingga mode malam."/>
          </div>
        </div>
      </section>

      {/* Interactive Join Section */}
      <section className="pb-24 px-4">
        <div className="max-w-4xl mx-auto bg-primary rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden shadow-xl">
           <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           <div className="relative z-10">
              <h2 className="text-2xl md:text-4xl font-black tracking-tighter mb-6 leading-tight">Mulai Bab Baru <br /> Dalam Karier Menulismu?</h2>
              <p className="text-white/80 text-sm md:text-base mb-8 max-w-lg mx-auto font-medium">Buka potensi penuh dirimu dan jangkau puluhan ribu pembaca di seluruh Indonesia.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                 <button onClick={openRegister} className="bg-white text-primary px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-lg">Daftar Penulis</button>
                 <button onClick={openLogin} className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-white/20 transition-all">Sudah Punya Akun</button>
              </div>
           </div>
        </div>
      </section>
    </div>);
}
function FeatureCard({ icon, title, desc }) {
    return (<motion.div whileHover={{ y: -8 }} className="bg-[var(--bg-secondary)] p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-[var(--border)] hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 group">
      <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary mb-6 md:mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500">
         {icon}
      </div>
      <h3 className="text-xl md:text-2xl font-black text-[var(--text-primary)] mb-3 md:mb-4 tracking-tight">{title}</h3>
      <p className="text-sm md:text-base text-[var(--text-secondary)] font-medium leading-relaxed opacity-70">{desc}</p>
    </motion.div>);
}
