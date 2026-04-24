import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
export default function Footer() {
    const handleLanguageChange = (lang) => {
        alert(`Bahasa diubah ke: ${lang}`);
        // Real implementation would involve i18n library
    };
    return (<footer className="bg-[var(--bg-secondary)] border-t border-[var(--border)] pt-12 pb-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-12">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg">
                <Sparkles size={16}/>
              </div>
              <span className="text-xl font-black text-[var(--text-primary)] tracking-tighter">NovelKita</span>
            </Link>
            <p className="text-[var(--text-secondary)] text-sm font-medium leading-relaxed opacity-70 max-w-sm">
              Platform literasi digital premium untuk penulis berbakat dan pembaca setia di Indonesia.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Eksplorasi</h4>
            <ul className="space-y-3">
              <FooterLink to="/home">Jelajahi Novel</FooterLink>
              <FooterLink to="/home?genre=Fantasi">Fantasi</FooterLink>
              <FooterLink to="/home?genre=Romansa">Romansa</FooterLink>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[var(--text-primary)] mb-6">Bantuan</h4>
            <ul className="space-y-3">
              <FooterLink to="#">Ketentuan Layanan</FooterLink>
              <FooterLink to="#">Kebijakan Privasi</FooterLink>
              <FooterLink to="#">Kontak Kami</FooterLink>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--border)] flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-widest leading-none">
            © 2026 NovelKita. All rights reserved.
          </p>
          <div className="flex gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)]">
            <button onClick={() => handleLanguageChange('English (US)')} className="hover:text-primary transition-colors">English (US)</button>
            <button onClick={() => handleLanguageChange('Bahasa Indonesia')} className="hover:text-primary transition-colors">Bahasa Indonesia</button>
          </div>
        </div>
      </div>
    </footer>);
}
function SocialLink({ icon, href }) {
    return (<a href={href} className="w-10 h-10 bg-[var(--bg-tertiary)] rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-primary hover:text-white transition-all shadow-sm border border-[var(--border)]">
      {icon}
    </a>);
}
function FooterLink({ to, children }) {
    return (<li>
      <Link to={to} className="text-[var(--text-secondary)] font-medium hover:text-primary transition-all text-sm opacity-70 hover:opacity-100 flex items-center gap-2 group">
        <span className="w-1 h-1 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-all"></span>
        {children}
      </Link>
    </li>);
}
