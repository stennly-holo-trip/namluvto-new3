import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon, Settings, Music, MessageCircle, FileText, Calendar } from 'lucide-react';

interface ProfileModalProps {
    onAdminClick: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onAdminClick }) => {
    const { user } = useAuth();

    return (
        <div className="grid md:grid-cols-3 gap-12">
            <div className="md:col-span-1 text-center">
                <div className="relative inline-block mb-6">
                    <img src={user?.avatarUrl || "https://picsum.photos/200/200?random=10"} className="w-48 h-48 rounded-[40px] shadow-2xl border-4 border-white" alt="User Avatar"/>
                    <div className="absolute -bottom-4 -right-4 bg-primary text-white p-4 rounded-3xl shadow-xl">
                        <UserIcon size={24} />
                    </div>
                </div>
                <h3 className="text-2xl font-black mb-1">{user?.name}</h3>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-8">
                    {user?.role === 'admin' ? 'Administrátor' : user?.role === 'actor' ? 'Hlasový Interpret' : 'Zákazník Premium'}
                </p>
                {user?.role === 'admin' && (
                    <button onClick={onAdminClick} className="w-full py-4 bg-primary text-white font-black rounded-2xl shadow-lg mb-4 flex items-center justify-center gap-2"><Settings size={18}/> Správa webu</button>
                )}
                {user?.role === 'actor' && (
                    <button onClick={onAdminClick} className="w-full py-4 bg-primary text-white font-black rounded-2xl shadow-lg mb-4 flex items-center justify-center gap-2"><Music size={18}/> Správa mých zvuků</button>
                )}
                <button className="w-full py-4 bg-gray-50 text-tertiary font-black rounded-2xl border border-gray-100 hover:bg-gray-100 transition-all mb-4">Upravit údaje</button>
            </div>
            <div className="md:col-span-2 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Kredit k čerpání</p>
                        <p className="text-3xl font-black text-tertiary">2 450 Kč</p>
                    </div>
                    <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Moje nahrávky</p>
                        <p className="text-3xl font-black text-tertiary">14</p>
                    </div>
                </div>
                <div className="space-y-4">
                    <h4 className="font-black text-lg uppercase tracking-widest mb-4">Moje Aktivita</h4>
                    {[
                        { icon: <MessageCircle className="text-primary" />, t: "Zpráva od Jana Nováka", d: "Před 2 hodinami" },
                        { icon: <FileText className="text-blue-500" />, t: "Nahrávka 'Spot_Final.wav' připravena", d: "Včera v 18:40" },
                        { icon: <Calendar className="text-green-500" />, t: "Platba za tarif Professional proběhla", d: "3. dubna 2025" }
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-2xl transition-all cursor-pointer group">
                            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-all">{item.icon}</div>
                            <div>
                                <p className="font-bold text-tertiary">{item.t}</p>
                                <p className="text-xs text-gray-400">{item.d}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
