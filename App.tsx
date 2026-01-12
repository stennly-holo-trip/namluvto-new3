import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { Marketplace } from './components/Marketplace';
import { AIStudio } from './components/AIStudio';
import { Pricing } from './components/Pricing';
import { SoundLibrary } from './components/SoundLibrary';
import { VideoStudio } from './components/VideoStudio';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { db } from './services/dbService';
import { LayoutDashboard, Music } from 'lucide-react';
import { Modal } from './components/Modal';
import { CallToAction } from './components/CallToAction';
import { ProfileModal } from './components/ProfileModal';
import { ProjectsModal } from './components/ProjectsModal';

const AppContent: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'login' | 'profile' | 'projects' | 'admin' | null>(null);
  const { isAuthenticated, user } = useAuth();
  const [config, setConfig] = useState(db.getConfig());

  useEffect(() => {
    const handleUpdate = () => setConfig(db.getConfig());
    window.addEventListener('db-update', handleUpdate);
    return () => window.removeEventListener('db-update', handleUpdate);
  }, []);

  const closeModal = () => setActiveModal(null);

  return (
    <div className="min-h-screen bg-white text-tertiary font-sans selection:bg-primary/20 selection:text-primary">
      <Navigation 
        onLoginClick={() => setActiveModal('login')} 
        onProfileClick={() => setActiveModal('profile')}
        onProjectsClick={() => setActiveModal('projects')}
      />
      
      {/* Admin Quick Link */}
      {isAuthenticated && user?.role === 'admin' && (
        <button 
          onClick={() => setActiveModal('admin')}
          className="fixed bottom-8 left-8 z-50 bg-tertiary text-white p-5 rounded-3xl shadow-2xl flex items-center gap-3 hover:scale-110 active:scale-95 transition-all border border-white/10 group"
        >
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <LayoutDashboard size={20} />
          </div>
          <span className="font-black text-xs uppercase tracking-widest pr-2">Administrace webu</span>
        </button>
      )}

      {/* Actor Quick Upload Link */}
      {isAuthenticated && user?.role === 'actor' && (
        <button 
          onClick={() => setActiveModal('admin')} // Redirect to management
          className="fixed bottom-8 right-8 z-50 bg-primary text-white p-5 rounded-3xl shadow-2xl flex items-center gap-3 hover:scale-110 active:scale-95 transition-all group"
        >
          <div className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center">
            <Music size={20} />
          </div>
          <span className="font-black text-xs uppercase tracking-widest pr-2">Můj Studio Panel</span>
        </button>
      )}

      <main>
        <Hero />
        <HowItWorks />
        <Marketplace />
        <SoundLibrary />
        <VideoStudio />
        <AIStudio />
        <Pricing />
        <CallToAction onRegisterClick={() => setActiveModal('login')} />
      </main>

      <Footer />

      {activeModal === 'login' && <LoginPage onClose={closeModal} />}
      {activeModal === 'admin' && <Modal title="System Administration" full onClose={closeModal}><AdminDashboard /></Modal>}
      
      {activeModal === 'profile' && (
        <Modal title="Můj profil" onClose={closeModal}>
          <ProfileModal onAdminClick={() => setActiveModal('admin')} />
        </Modal>
      )}

      {activeModal === 'projects' && (
        <Modal title="Moje projekty" onClose={closeModal}>
          <ProjectsModal />
        </Modal>
      )}

      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-in { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
