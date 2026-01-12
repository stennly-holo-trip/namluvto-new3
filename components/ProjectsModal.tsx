import React from 'react';
import { Briefcase, ArrowRight } from 'lucide-react';

export const ProjectsModal: React.FC = () => {
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center mb-10">
                <div className="flex gap-4">
                    <button className="px-6 py-2 bg-primary text-white rounded-xl font-black text-sm">Aktivní (3)</button>
                    <button className="px-6 py-2 bg-gray-50 text-gray-400 rounded-xl font-black text-sm hover:text-tertiary">Archiv (12)</button>
                </div>
                <button className="px-6 py-3 bg-tertiary text-white rounded-xl font-black text-sm hover:bg-black transition-all">+ Nový projekt</button>
            </div>
            
            {[
                { name: "Radiospot Jaro 2025", actor: "Jan Novák", status: "Čeká na schválení", color: "bg-orange-500" },
                { name: "Audiokniha: Kapitola 1", actor: "AI - Kore", status: "Dokončeno", color: "bg-green-500" },
                { name: "E-learning pro školy", actor: "Jana Kovářová", status: "V nahrávání", color: "bg-blue-500" }
            ].map((project, i) => (
                <div key={i} className="group bg-gray-50 p-8 rounded-[40px] border border-gray-100 hover:shadow-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary">
                            <Briefcase size={32} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-tertiary mb-1">{project.name}</h3>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Interpret: {project.actor}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="text-right">
                            <span className={`inline-block px-3 py-1 rounded-lg text-white text-[10px] font-black uppercase mb-2 ${project.color}`}>{project.status}</span>
                            <p className="text-xs text-gray-400 font-bold uppercase">Aktualizováno: Dnes</p>
                        </div>
                        <button className="p-4 bg-white rounded-2xl text-tertiary hover:bg-primary hover:text-white transition-all shadow-sm">
                            <ArrowRight size={24} strokeWidth={3} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};
