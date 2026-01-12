import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  full?: boolean;
}

export const Modal: React.FC<ModalProps> = ({ title, onClose, children, full }) => (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
        <div className={`relative bg-white rounded-[40px] shadow-2xl w-full ${full ? 'max-w-7xl h-[90vh]' : 'max-w-4xl max-h-[90vh]'} overflow-hidden flex flex-col animate-scale-in`}>
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <h2 className="text-3xl font-black text-tertiary uppercase tracking-tight">{title}</h2>
                <button onClick={onClose} className="p-4 bg-gray-50 text-gray-400 hover:text-red-500 rounded-full transition-all">
                    <X size={24} />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                {children}
            </div>
        </div>
    </div>
);
