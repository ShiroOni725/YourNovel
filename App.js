import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AnimatePresence } from 'motion/react';
// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModals from './components/AuthModals';
import LoginAnimation from './components/LoginAnimation';
// Pages
import Landing from './pages/Landing';
import Home from './pages/Home';
import NovelDetail from './pages/NovelDetail';
import Read from './pages/Read';
import Dashboard from './pages/Dashboard';
import NovelEdit from './pages/NovelEdit';
import ChapterEdit from './pages/ChapterEdit';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import SeriesUniverseManager from './pages/SeriesUniverseManager';
import SeriesList from './pages/SeriesList';
import SeriesDetail from './pages/SeriesDetail';
import UniverseList from './pages/UniverseList';
import UniverseDetail from './pages/UniverseDetail';

function AppContent() {
    const { user, showAuth, closeAuth, loginAnimationUser, clearLoginAnimation } = useAuth();
    return (
        <Router>
            <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
                <Navbar />
                <main className="flex-1">
                    <Routes>
                        <Route path="/" element={user ? <Navigate to="/home" /> : <Landing />} />
                        <Route path="/home" element={<Home />} />
                        <Route path="/novel/:id" element={<NovelDetail />} />
                        <Route path="/read/:novelId/:chapterId" element={<Read />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/novel-edit/:id" element={<NovelEdit />} />
                        <Route path="/chapter-edit/:chapterId/:novelId" element={<ChapterEdit />} />
                        <Route path="/favorites" element={<Favorites />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/profile/:userId" element={<Profile />} />
                        <Route path="/series" element={<SeriesList />} />
                        <Route path="/series/:id" element={<SeriesDetail />} />
                        <Route path="/universe" element={<UniverseList />} />
                        <Route path="/universe/:id" element={<UniverseDetail />} />
                        <Route path="/series-manager" element={<SeriesUniverseManager />} />
                    </Routes>
                </main>

                <Footer />

                <AnimatePresence>
                    {showAuth && (
                        <AuthModals initialMode={showAuth} onClose={closeAuth} onSuccess={() => { }} />
                    )}
                </AnimatePresence>

                {loginAnimationUser && (
                    <LoginAnimation user={loginAnimationUser} onComplete={clearLoginAnimation} />
                )}
            </div>
        </Router>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
