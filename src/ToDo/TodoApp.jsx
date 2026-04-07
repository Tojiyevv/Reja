import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, Plus, X, Check, History, Zap, Sun, Moon, 
  CalendarDays, AlertTriangle, FolderPlus, Rocket, 
  ChevronLeft, Pin, Folder, ChevronRight
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';

// --- ANIMATION STYLES ---
const animationStyles = `
  @keyframes glowPin {
    0% { box-shadow: 0 0 5px rgba(250, 204, 21, 0.2); border-color: rgba(250, 204, 21, 0.4); }
    50% { box-shadow: 0 0 20px rgba(250, 204, 21, 0.6); border-color: rgba(250, 204, 21, 0.8); }
    100% { box-shadow: 0 0 5px rgba(250, 204, 21, 0.2); border-color: rgba(250, 204, 21, 0.4); }
  }
  .animate-pin-glow { animation: glowPin 2s infinite ease-in-out; }
`;

const TodoApp = () => {
  const [isDark, setIsDark] = useState(false);
  const [currentFileId, setCurrentFileId] = useState('main'); 
  const [showArchive, setShowArchive] = useState(false); 
  const [newFileName, setNewFileName] = useState("");
  const [isNewFileModalOpen, setIsNewFileModalOpen] = useState(false);
  const [reja, setReja] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // --- DATA MANAGEMENT ---
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('anor_ultimate_v6');
    return saved ? JSON.parse(saved) : {
      currentDate: new Date().toISOString().split('T')[0],
      archives: {
        'main': { title: "Bugun", tasks: [], createdAt: new Date().toISOString() }
      }
    };
  });

  useEffect(() => {
    const checkStatus = () => {
      const now = new Date();
      setIsDark(now.getHours() >= 19 || now.getHours() < 7);
      const bugunStr = now.toISOString().split('T')[0];
      const copyData = { ...data };
      let hasUpdates = false;

      if (data.currentDate !== bugunStr) {
        const oldDate = data.currentDate;
        copyData.archives[oldDate] = { ...copyData.archives['main'], createdAt: oldDate };
        copyData.archives['main'] = { title: "Bugun", tasks: [], createdAt: bugunStr };
        copyData.currentDate = bugunStr;
        hasUpdates = true;
      }

      Object.keys(copyData.archives).forEach(key => {
        if (key === 'main') return;
        const dateCreated = new Date(copyData.archives[key].createdAt);
        if ((now - dateCreated) / (1000 * 60 * 60 * 24) >= 7) {
          delete copyData.archives[key];
          hasUpdates = true;
        }
      });
      if (hasUpdates) setData(copyData);
    };
    checkStatus();
    const timer = setInterval(checkStatus, 60000);
    return () => clearInterval(timer);
  }, [data]);

  useEffect(() => {
    localStorage.setItem('anor_ultimate_v6', JSON.stringify(data));
  }, [data]);

  // --- ACTIONS ---
  const addTask = (e) => {
    e.preventDefault();
    if (!reja.trim()) return toast.error("Reja kiritilmadi!");
    const newTask = { 
      id: Date.now(), text: reja, pinned: isPinned, done: false, 
      time: new Date().toLocaleTimeString('uz-UZ', {hour:'2-digit', minute:'2-digit'}) 
    };
    const updatedArchives = { ...data.archives };
    updatedArchives[currentFileId].tasks = [newTask, ...updatedArchives[currentFileId].tasks];
    setData(prev => ({ ...prev, archives: updatedArchives }));
    setReja("");
    setIsPinned(false);
    toast.success(isPinned ? "Muhim reja qadaldi!" : "Reja qo'shildi");
  };

  const createNewFile = (e) => {
    e.preventDefault();
    if (!newFileName.trim()) return toast.error("Nom kiritilmadi!");
    const id = "file_" + Date.now();
    setData(prev => ({
      ...prev,
      archives: { ...prev.archives, [id]: { title: newFileName, tasks: [], createdAt: new Date().toISOString() } }
    }));
    setNewFileName("");
    setIsNewFileModalOpen(false);
    setCurrentFileId(id);
    setShowArchive(false);
    toast.success(`"${newFileName}" ochildi`);
  };

  const activeFile = data.archives[currentFileId] || data.archives['main'];
  const sortedTasks = useMemo(() => {
    return [...activeFile.tasks].sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1));
  }, [activeFile.tasks]);

  const foiz = activeFile.tasks.length > 0 
    ? Math.round((activeFile.tasks.filter(t => t.done).length / activeFile.tasks.length) * 100) : 0;

  return (
    <>
      <style>{animationStyles}</style>
      <div className={`w-full h-screen sm:max-w-md sm:mx-auto flex flex-col transition-all duration-700 relative overflow-hidden ${isDark ? 'bg-[#0a0a0c] text-white' : 'bg-gray-50 text-gray-900'}`}>
        <Toaster position="top-center" richColors />

        {/* --- HEADER --- */}
        <div className="p-6 pt-12 flex items-center justify-between relative z-50">
          {!showArchive ? (
            <button 
              onClick={() => setShowArchive(true)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border transition-all active:scale-90 ${isDark ? 'bg-white/5 border-white/10' : 'bg-indigo-600 border-indigo-700 text-white shadow-lg'}`}
            >
              <ChevronLeft size={18} /> <span className="text-[10px] font-black uppercase tracking-widest">Arxiv</span>
            </button>
          ) : <div className="w-10"></div>}
          
          <h2 className="text-xs font-black uppercase tracking-[0.4em] opacity-30 italic">Anor Pro</h2>

          <div className={`p-3 rounded-2xl border transition-all ${isDark ? 'bg-white/10 border-white/10 text-yellow-400' : 'bg-white border-gray-100 text-indigo-600 shadow-sm'}`}>
              {isDark ? <Moon size={20} /> : <Sun size={20} />}
          </div>
        </div>

        {/* --- MAIN AREA --- */}
        <div className="flex-1 overflow-y-auto px-6 pb-32 relative z-10 min-h-0">
          
          {showArchive ? (
            /* --- ARCHIVE VIEW --- */
            <div className="animate-in slide-in-from-right duration-500 min-h-[500px]">
              <div className="flex justify-between items-end mb-8 pt-4">
                  <div>
                      <h1 className="text-4xl font-black italic tracking-tighter uppercase">Fayllar</h1>
                      <p className="text-[10px] font-bold opacity-30 uppercase tracking-[0.2em] mt-1">Barcha arxivlar</p>
                  </div>
                  <button onClick={() => setIsNewFileModalOpen(true)} className="w-14 h-14 bg-indigo-600 text-white rounded-3xl flex items-center justify-center shadow-xl shadow-indigo-500/30 active:scale-95 transition-all">
                      <Plus size={32} strokeWidth={3} />
                  </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                  {Object.keys(data.archives).sort((a,b) => b === 'main' ? 1 : -1).map((key) => (
                      <button 
                        key={key}
                        onClick={() => { setCurrentFileId(key); setShowArchive(false); }}
                        className={`p-6 rounded-[35px] border flex items-center justify-between transition-all active:scale-[0.98] ${key === currentFileId ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xl' : (isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100 shadow-sm')}`}
                      >
                          <div className="flex items-center gap-5 text-left">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${key === currentFileId ? 'bg-white/20' : (isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600')}`}>
                                  {key === 'main' ? <Zap size={26} /> : <Folder size={26} />}
                              </div>
                              <div>
                                  <h3 className="font-black text-xl italic leading-none">{data.archives[key].title}</h3>
                                  <p className={`text-[10px] font-bold uppercase mt-2 opacity-40 ${key === currentFileId ? 'text-white/70' : ''}`}>
                                      {data.archives[key].tasks.length} ta vazifa
                                  </p>
                              </div>
                          </div>
                          <ChevronRight size={20} className={key === currentFileId ? 'text-white' : 'opacity-20'} />
                      </button>
                  ))}
              </div>
            </div>
          ) : (
            /* --- TASK VIEW --- */
            <div className="animate-in slide-in-from-left duration-500 min-h-[500px]">
              <div className="mb-8 pt-4">
                  <h1 className="text-4xl font-black italic tracking-tighter uppercase">{activeFile.title}</h1>
                  <p className="text-[10px] font-bold opacity-30 uppercase tracking-[0.2em]">{data.currentDate}</p>
                  
                  <div className="mt-6 flex items-center gap-4">
                      <div className="h-2 flex-1 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 transition-all duration-1000 shadow-[0_0_15px_rgba(79,70,229,0.4)]" style={{ width: `${foiz}%` }}></div>
                      </div>
                      <span className="text-xs font-black text-indigo-500">{foiz}%</span>
                  </div>
              </div>

              <div className={`p-5 rounded-[32px] border mb-8 transition-all ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100 shadow-xl shadow-gray-200/40'}`}>
                  <div className="flex gap-2 mb-4">
                      <button onClick={() => setIsPinned(true)} className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 ${isPinned ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' : 'bg-gray-100 dark:bg-white/5 opacity-50'}`}>
                          <Pin size={14} /> Qadalgan
                      </button>
                      <button onClick={() => setIsPinned(false)} className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase transition-all ${!isPinned ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-gray-100 dark:bg-white/5 opacity-50'}`}>
                          📌 Oddiy
                      </button>
                  </div>
                  <form onSubmit={addTask} className="relative">
                      <input 
                          value={reja}
                          onChange={(e) => setReja(e.target.value)}
                          placeholder="Yangi reja..."
                          className="w-full bg-transparent border-none py-2 outline-none text-xl font-bold placeholder:opacity-20"
                      />
                      <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-indigo-600"><Plus size={32} strokeWidth={3} /></button>
                  </form>
              </div>

              <div className="space-y-4">
                  {sortedTasks.map((item) => (
                      <div key={item.id} className={`group flex items-center gap-4 p-5 rounded-[30px] border transition-all ${item.pinned ? (isDark ? 'bg-yellow-500/5 animate-pin-glow' : 'bg-white border-yellow-400 shadow-lg animate-pin-glow') : (isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100 shadow-sm')}`}>
                          <button onClick={() => {
                              const up = {...data.archives};
                              up[currentFileId].tasks = up[currentFileId].tasks.map(t => t.id === item.id ? {...t, done: !t.done} : t);
                              setData(prev => ({...prev, archives: up}));
                          }} className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${item.done ? 'bg-green-500 border-green-500' : (item.pinned ? 'border-yellow-500' : 'border-gray-300')}`}>
                              {item.done && <Check size={20} className="text-white" strokeWidth={4} />}
                          </button>
                          <div className="flex-1 overflow-hidden">
                              <p className={`font-black tracking-tight text-lg truncate ${item.done ? 'line-through opacity-20 italic' : ''}`}>{item.text}</p>
                              <div className="flex items-center gap-2 mt-1">
                                  {item.pinned && <Pin size={10} className="text-yellow-500" fill="currentColor" />}
                                  <span className="text-[10px] font-black opacity-30 uppercase">{item.time}</span>
                              </div>
                          </div>
                          <button onClick={() => {
                              const up = {...data.archives};
                              up[currentFileId].tasks = up[currentFileId].tasks.filter(t => t.id !== item.id);
                              setData(prev => ({...prev, archives: up}));
                          }} className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><X size={20} /></button>
                      </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* --- FOOTER DELETE --- */}
        {!showArchive && activeFile.tasks.length > 0 && (
          <div className="fixed bottom-8 left-0 right-0 px-10 z-50">
            <button onClick={() => setIsDeleteModalOpen(true)} className="w-full py-5 bg-red-500/10 text-red-500 border border-red-500/20 rounded-[28px] font-black uppercase tracking-widest text-[11px] hover:bg-red-500 hover:text-white transition-all shadow-xl shadow-red-500/10">Faylni Tozalash</button>
          </div>
        )}

        {/* --- MODAL: NEW FILE (TINIQLASHTIRILGAN) --- */}
        <Transition show={isNewFileModalOpen} as={React.Fragment}>
          <Dialog onClose={() => setIsNewFileModalOpen(false)} className="relative z-[100]">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md" />
            <div className="fixed inset-0 flex items-center justify-center p-6">
              <Dialog.Panel className={`w-full max-w-sm rounded-[44px] p-10 border shadow-2xl ${isDark ? 'bg-[#1a1a1e] border-white/20 text-white' : 'bg-white border-gray-100 text-gray-900'}`}>
                <div className={`w-20 h-20 rounded-[30px] flex items-center justify-center mb-6 mx-auto ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                  <FolderPlus size={42} />
                </div>
                <Dialog.Title className="text-3xl font-black italic tracking-tighter uppercase text-center mb-8">Yangi Fayl</Dialog.Title>
                <form onSubmit={createNewFile} className="space-y-8">
                  <input 
                    autoFocus value={newFileName} onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="Fayl nomi..."
                    className={`w-full bg-transparent border-b-2 py-4 px-2 outline-none text-xl font-bold ${isDark ? 'border-white/30 text-white placeholder:text-white/20' : 'border-gray-300 text-gray-900'}`}
                  />
                  <div className="flex flex-col gap-4">
                    <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[26px] font-black uppercase text-sm shadow-xl shadow-indigo-500/40">Yaratish</button>
                    <button type="button" onClick={() => setIsNewFileModalOpen(false)} className={`w-full py-4 rounded-[26px] font-black uppercase text-[11px] ${isDark ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-600'}`}>Bekor Qilish</button>
                  </div>
                </form>
              </Dialog.Panel>
            </div>
          </Dialog>
        </Transition>

        {/* --- MODAL: DELETE (TASDIQLASH) --- */}
        <Transition show={isDeleteModalOpen} as={React.Fragment}>
          <Dialog onClose={() => setIsDeleteModalOpen(false)} className="relative z-[100]">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md" />
            <div className="fixed inset-0 flex items-center justify-center p-6">
              <Dialog.Panel className={`w-full max-w-xs rounded-[44px] p-10 text-center border shadow-2xl ${isDark ? 'bg-[#1a1a1e] border-white/20 text-white' : 'bg-white border-gray-100'}`}>
                <div className="mx-auto w-20 h-20 bg-red-500/10 text-red-500 rounded-[30px] flex items-center justify-center mb-6"><AlertTriangle size={40} /></div>
                <Dialog.Title className="text-2xl font-black uppercase mb-2 italic">Tozalash?</Dialog.Title>
                <p className="text-[11px] font-bold opacity-50 uppercase tracking-widest mb-10 italic">Hamma narsa o'chadi!</p>
                <div className="flex flex-col gap-4">
                  <button onClick={() => {
                    const up = {...data.archives}; up[currentFileId].tasks = [];
                    setData(prev => ({...prev, archives: up}));
                    setIsDeleteModalOpen(false);
                    toast.info("Tozalandi");
                  }} className="w-full py-5 bg-red-500 text-white rounded-[26px] font-black uppercase text-xs">O'chirish</button>
                  <button onClick={() => setIsDeleteModalOpen(false)} className={`w-full py-4 rounded-[26px] font-black uppercase text-[11px] ${isDark ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-600'}`}>Qolsin</button>
                </div>
              </Dialog.Panel>
            </div>
          </Dialog>
        </Transition>
      </div>
    </>
  );
};

export default TodoApp;