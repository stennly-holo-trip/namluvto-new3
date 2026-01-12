import React, { useState, useRef, useEffect } from 'react';
import { db } from '../services/dbService';
import { GoogleGenAI } from '@google/genai';
import { VideoProject, VoiceActor, SoundSample, AudioBlock } from '../types';
import { Play, Pause, Video, Mic, Music, Volume2, Wand2, CreditCard, ChevronRight, Plus, Trash2, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export const VideoStudio: React.FC = () => {
  const [step, setStep] = useState<'setup' | 'editor' | 'ai' | 'payment'>('setup');
  const [project, setProject] = useState<VideoProject>({
    id: Math.random().toString(36).substr(2, 9),
    title: 'Můj projekt s videem',
    videoUrl: '',
    description: '',
    status: 'draft',
    tracks: { voiceover: [], sfx: [], music: [] },
    createdAt: Date.now()
  });

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sounds = db.getSounds();
  const actors = db.getActors();

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = await db.uploadFile(e.target.files[0]);
      setProject({ ...project, videoUrl: url });
    }
  };

  const addBlock = (track: keyof VideoProject['tracks'], sample: SoundSample) => {
    const newBlock: AudioBlock = {
      id: Math.random().toString(),
      sampleId: sample.id,
      title: sample.title,
      startTime: currentTime,
      duration: 3, // Default 3s for SFX
      volume: 80
    };
    setProject({
      ...project,
      tracks: {
        ...project.tracks,
        [track]: [...project.tracks[track], newBlock]
      }
    });
  };

  const removeBlock = (track: keyof VideoProject['tracks'], id: string) => {
      setProject({
          ...project,
          tracks: {
              ...project.tracks,
              [track]: project.tracks[track].filter(b => b.id !== id)
          }
      });
  };

  const handleAIRequest = async () => {
    setIsOptimizing(true);
    setAiAdvice([]);
    try {
      if (!process.env.API_KEY) {
        throw new Error("API key is not configured");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze this video sound project: 
      - Voiceover pieces: ${project.tracks.voiceover.length}
      - Sound Effects pieces: ${project.tracks.sfx.length}
      - Background Music: ${project.tracks.music.length}
      User vision: ${project.description}
      Give 3-4 professional sound design suggestions for balance, transitions and emotion. 
      Format as a simple list of advice.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const advice = response.text.split('\n').filter(l => l.trim().length > 5);
      setAiAdvice(advice);
      setStep('ai');
    } catch (err: any) {
      console.error(err);
      if (String(err.message).includes('API key')) {
        setAiAdvice(["Klíč API není nakonfigurován. Nastavte jej prosím v souboru .env.local pro místní vývoj nebo jej vyberte v dialogovém okně AI Studia."]);
      } else {
        setAiAdvice(["AI optimalizace je momentálně nedostupná. Zkuste to prosím později."]);
      }
      setStep('ai');
    } finally {
      setIsOptimizing(false);
    }
  };

  const calculateTotal = () => {
    const actorPrice = project.actorId ? 1200 : 0;
    const sfxPrice = project.tracks.sfx.length * 25;
    const musicPrice = project.tracks.music.length * 150;
    const platformFee = 200;
    return actorPrice + sfxPrice + musicPrice + platformFee;
  };

  // UI Components
  const SetupStep = () => (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in">
        <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-xl">
            <h3 className="text-3xl font-black mb-8 flex items-center gap-3"><Video className="text-primary" /> Start Nového Projektu</h3>
            <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-6">
                    <div className="p-12 border-2 border-dashed border-gray-200 rounded-[32px] flex flex-col items-center text-center group hover:border-primary/50 transition-all">
                        {project.videoUrl ? (
                            <div className="space-y-4">
                                <CheckCircle size={48} className="text-green-500 mx-auto" />
                                <p className="text-xs font-black uppercase text-tertiary">Video Nahráno</p>
                                <button onClick={() => setProject({...project, videoUrl: ''})} className="text-[10px] font-black text-red-500 hover:underline">Odstranit</button>
                            </div>
                        ) : (
                            <>
                                <Video size={48} className="text-gray-200 mb-4 group-hover:text-primary transition-colors" />
                                <p className="text-sm font-bold text-gray-400 mb-4">Nahrajte své video (MP4, MOV)</p>
                                <input type="file" onChange={handleVideoUpload} className="hidden" id="video-upload" />
                                <label htmlFor="video-upload" className="px-6 py-3 bg-tertiary text-white rounded-xl font-black text-xs cursor-pointer hover:bg-black transition-all">VYBRAT SOUBOR</label>
                            </>
                        )}
                    </div>
                </div>
                <div className="space-y-6">
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">Výběr Hlasu</label>
                        <select 
                            value={project.actorId} 
                            onChange={(e) => setProject({...project, actorId: e.target.value})}
                            className="w-full p-4 bg-gray-50 border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/20 font-bold"
                        >
                            <option value="">Vyberte interpreta...</option>
                            {actors.map(a => <option key={a.id} value={a.id}>{a.name} ({a.priceRange})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase block mb-2 tracking-widest">Vaše Představa</label>
                        <textarea 
                            value={project.description}
                            onChange={(e) => setProject({...project, description: e.target.value})}
                            placeholder="Popište náladu, emoce nebo konkrétní časové body..."
                            className="w-full h-32 p-4 bg-gray-50 border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/20 font-bold resize-none"
                        />
                    </div>
                </div>
            </div>
            <button 
                onClick={() => setStep('editor')}
                disabled={!project.videoUrl}
                className="w-full mt-10 py-5 bg-primary text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-secondary transition-all disabled:opacity-30"
            >
                VSTOUPIT DO EDITORU <ChevronRight size={20} />
            </button>
        </div>
    </div>
  );

  const EditorStep = () => (
    <div className="grid lg:grid-cols-4 gap-8 h-[80vh] animate-fade-in">
        <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Video Preview */}
            <div className="bg-black rounded-[40px] overflow-hidden aspect-video relative group border-4 border-tertiary shadow-2xl">
                {project.videoUrl ? (
                    <video ref={videoRef} src={project.videoUrl} className="w-full h-full object-contain" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">Žádné video</div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => {setIsPlaying(!isPlaying); isPlaying ? videoRef.current?.pause() : videoRef.current?.play();}} className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center hover:scale-110 transition-all">
                        {isPlaying ? <Pause size={32} fill="white" /> : <Play size={32} fill="white" className="ml-1" />}
                    </button>
                </div>
            </div>

            {/* Timeline */}
            <div className="bg-tertiary rounded-[32px] p-8 space-y-4 shadow-inner overflow-hidden flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                        <Clock size={20} className="text-primary" />
                        <span className="font-mono text-xl text-white">{Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} / {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}</span>
                    </div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-white/10 text-white rounded-lg text-[10px] font-black hover:bg-primary transition-all">PŘIDAT BOD</button>
                    </div>
                </div>

                {/* Tracks */}
                <div className="space-y-3 relative">
                    {/* Playhead */}
                    <div 
                        className="absolute top-0 bottom-0 w-[2px] bg-white z-20 pointer-events-none transition-all duration-100 shadow-[0_0_10px_white]"
                        style={{ left: `${(currentTime / duration) * 100}%` }}
                    ></div>

                    {/* Track 1: Voiceover */}
                    <div className="relative h-14 bg-white/5 rounded-xl border border-white/5 group overflow-hidden">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[8px] font-black text-primary uppercase tracking-widest z-10">
                            <Mic size={12} /> MLUVENÉ SLOVO
                        </div>
                        {project.tracks.voiceover.map(block => (
                             <div 
                                key={block.id}
                                className="absolute h-full bg-primary/30 border-x-2 border-primary flex items-center justify-center group/block"
                                style={{ left: `${(block.startTime / duration) * 100}%`, width: `${(block.duration / duration) * 100}%` }}
                             >
                                <span className="text-[8px] font-black text-white truncate px-1">{block.title}</span>
                                <button onClick={() => removeBlock('voiceover', block.id)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-block/hover:opacity-100 transition-opacity"><Trash2 size={8}/></button>
                             </div>
                        ))}
                    </div>

                    {/* Track 2: SFX */}
                    <div className="relative h-14 bg-white/5 rounded-xl border border-white/5 group overflow-hidden">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[8px] font-black text-blue-400 uppercase tracking-widest z-10">
                            <Volume2 size={12} /> ZVUKOVÉ EFEKTY
                        </div>
                        {project.tracks.sfx.map(block => (
                             <div 
                                key={block.id}
                                className="absolute h-full bg-blue-500/30 border-x-2 border-blue-400 flex items-center justify-center group/block"
                                style={{ left: `${(block.startTime / duration) * 100}%`, width: `${(block.duration / duration) * 100}%` }}
                             >
                                <span className="text-[8px] font-black text-white truncate px-1">{block.title}</span>
                                <button onClick={() => removeBlock('sfx', block.id)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-block/hover:opacity-100 transition-opacity"><Trash2 size={8}/></button>
                             </div>
                        ))}
                    </div>

                    {/* Track 3: Music */}
                    <div className="relative h-14 bg-white/5 rounded-xl border border-white/5 group overflow-hidden">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[8px] font-black text-purple-400 uppercase tracking-widest z-10">
                            <Music size={12} /> HUDEBNÍ PODKRES
                        </div>
                        {project.tracks.music.map(block => (
                             <div 
                                key={block.id}
                                className="absolute h-full bg-purple-500/30 border-x-2 border-purple-400 flex items-center justify-center group/block"
                                style={{ left: `${(block.startTime / duration) * 100}%`, width: `${(block.duration / duration) * 100}%` }}
                             >
                                <span className="text-[8px] font-black text-white truncate px-1">{block.title}</span>
                                <button onClick={() => removeBlock('music', block.id)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-block/hover:opacity-100 transition-opacity"><Trash2 size={8}/></button>
                             </div>
                        ))}
                    </div>

                    {/* Scrub Area */}
                    <input 
                        type="range" 
                        min="0" 
                        max={duration} 
                        step="0.1"
                        value={currentTime}
                        onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
                        className="w-full h-4 bg-transparent appearance-none cursor-pointer accent-white"
                    />
                </div>
            </div>
        </div>

        {/* Sidebar Library */}
        <div className="bg-gray-50 rounded-[40px] p-8 flex flex-col border border-gray-100">
            <h4 className="font-black text-tertiary mb-6 uppercase tracking-widest text-xs flex items-center gap-2"><Plus size={16} /> Knihovna Zvuků</h4>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {sounds.map(sound => (
                    <div key={sound.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:border-primary/30 transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[8px] font-black text-gray-300 uppercase">{sound.category}</span>
                            <span className="text-[8px] font-black text-primary">{sound.price} kr.</span>
                        </div>
                        <h5 className="font-black text-xs text-tertiary mb-3 leading-tight">{sound.title}</h5>
                        <div className="flex gap-2">
                             <button 
                                onClick={() => addBlock(sound.category === 'Hudební smyčky' ? 'music' : 'sfx', sound)}
                                className="flex-1 py-2 bg-tertiary text-white rounded-lg text-[8px] font-black hover:bg-primary transition-all uppercase"
                             >Vložit</button>
                             <button className="p-2 bg-gray-50 text-tertiary rounded-lg hover:bg-gray-100 transition-all"><Play size={10}/></button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="pt-8 border-t border-gray-100 space-y-4">
                <button 
                    onClick={handleAIRequest}
                    disabled={isOptimizing}
                    className="w-full py-4 bg-tertiary text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl"
                >
                    {isOptimizing ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} className="text-primary" />}
                    AI OPTIMALIZACE
                </button>
                <button 
                    onClick={() => setStep('payment')}
                    className="w-full py-4 bg-primary text-white rounded-2xl font-black text-xs hover:bg-secondary transition-all"
                >DOKONČIT PROJEKT</button>
            </div>
        </div>
    </div>
  );

  const AIStep = () => (
    <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="bg-white p-12 rounded-[50px] shadow-2xl border-4 border-primary relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 text-primary opacity-10"><Wand2 size={120} /></div>
            <h3 className="text-4xl font-black mb-8 relative z-10 leading-tight">AI Sound <span className="text-primary italic">Designer</span></h3>
            <p className="text-gray-400 font-bold mb-8 uppercase tracking-widest text-xs">Analýza vašeho projektu dokončena:</p>
            
            <div className="space-y-6 mb-12 relative z-10">
                {aiAdvice.map((advice, i) => (
                    <div key={i} className="flex gap-4 p-5 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-primary/20 transition-all">
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-xs font-black">{i+1}</div>
                        <p className="text-sm font-bold text-tertiary leading-relaxed">{advice}</p>
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-4 relative z-10">
                <button onClick={() => setStep('editor')} className="w-full py-5 bg-tertiary text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-black transition-all">
                    PŘIJMOUT A UPRAVIT EDITOR
                </button>
                <button onClick={() => setStep('payment')} className="w-full py-5 border-2 border-primary text-primary rounded-2xl font-black hover:bg-primary hover:text-white transition-all">
                    POKRAČOVAT K PLATBĚ
                </button>
            </div>
        </div>
    </div>
  );

  const PaymentStep = () => (
    <div className="max-w-xl mx-auto animate-fade-in">
        <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-gray-100">
            <h3 className="text-3xl font-black mb-10 text-center">Rekapitulace projektu</h3>
            
            <div className="space-y-4 mb-10">
                <div className="flex justify-between items-center py-4 border-b border-gray-50">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Interpret (Hlas)</span>
                    <span className="font-black text-tertiary">{project.actorId ? actors.find(a=>a.id === project.actorId)?.name : 'Nezvolen'}</span>
                    <span className="font-black text-primary">{project.actorId ? '1 200 Kč' : '0 Kč'}</span>
                </div>
                <div className="flex justify-between items-center py-4 border-b border-gray-50">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Zvukové Efekty ({project.tracks.sfx.length}x)</span>
                    <span className="font-black text-primary">{project.tracks.sfx.length * 25} Kč</span>
                </div>
                <div className="flex justify-between items-center py-4 border-b border-gray-50">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Hudební licence ({project.tracks.music.length}x)</span>
                    <span className="font-black text-primary">{project.tracks.music.length * 150} Kč</span>
                </div>
                <div className="flex justify-between items-center py-4 border-b border-gray-50">
                    <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Provize platformy</span>
                    <span className="font-black text-primary">200 Kč</span>
                </div>
            </div>

            <div className="bg-tertiary p-8 rounded-3xl text-white mb-10 flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest opacity-60">CELKEM K ÚHRADĚ</span>
                <span className="text-4xl font-black">{calculateTotal()} Kč</span>
            </div>

            <button 
                onClick={() => alert("Simulace platební brány...")}
                className="w-full py-6 bg-primary text-white rounded-2xl font-black text-xl flex items-center justify-center gap-4 hover:bg-secondary transition-all shadow-2xl shadow-primary/20"
            >
                <CreditCard size={28} /> ZAPLATIT A STÁHNOUT
            </button>
            <p className="text-center mt-6 text-[10px] font-bold text-gray-300 uppercase tracking-widest">Stažení bude dostupné v MP4 i WAV formátu</p>
        </div>
    </div>
  );

  return (
    <section id="video-studio" className="py-24 bg-accent min-h-[90vh] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Stepper */}
        <div className="flex justify-center mb-16">
            <div className="flex items-center gap-4 bg-white px-8 py-4 rounded-full shadow-lg border border-gray-50">
                {[
                  { id: 'setup', label: 'Poptávka', icon: <AlertCircle size={16}/> },
                  { id: 'editor', label: 'Editor', icon: <Video size={16}/> },
                  { id: 'ai', label: 'Optimalizace', icon: <Wand2 size={16}/> },
                  { id: 'payment', label: 'Platba', icon: <CreditCard size={16}/> }
                ].map((s, idx) => (
                    <React.Fragment key={s.id}>
                        <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors ${step === s.id ? 'text-primary' : 'text-gray-300'}`}>
                            {s.icon} {s.label}
                        </div>
                        {idx < 3 && <div className="w-8 h-[2px] bg-gray-100"></div>}
                    </React.Fragment>
                ))}
            </div>
        </div>

        {step === 'setup' && <SetupStep />}
        {step === 'editor' && <EditorStep />}
        {step === 'ai' && <AIStep />}
        {step === 'payment' && <PaymentStep />}
      </div>
    </section>
  );
};
