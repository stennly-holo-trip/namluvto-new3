import React from 'react';

interface CallToActionProps {
  onRegisterClick: () => void;
}

export const CallToAction: React.FC<CallToActionProps> = ({ onRegisterClick }) => (
  <section className="py-24 bg-tertiary text-white relative overflow-hidden">
    <div className="absolute top-0 left-0 w-full h-full bg-primary/5 pointer-events-none"></div>
    <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
        <h2 className="text-4xl lg:text-6xl font-black mb-10 leading-tight">Jste připraveni dát <br/>svému projektu <span className="text-primary italic">hlas</span>?</h2>
        <p className="text-gray-400 mb-12 max-w-2xl mx-auto text-xl font-medium">
            Ať už potřebujete lidský dotek emocí nebo bleskovou AI rychlost, na namluv.to najdete to nejlepší z obou světů.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
            <button onClick={onRegisterClick} className="bg-primary text-white px-12 py-5 rounded-2xl font-black text-lg shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all">
                Zaregistrovat se
            </button>
            <button className="bg-white/10 backdrop-blur-md border-2 border-white/20 text-white px-12 py-5 rounded-2xl font-black text-lg hover:bg-white/20 transition-all">
                Kontaktovat tým
            </button>
        </div>
    </div>
  </section>
);
