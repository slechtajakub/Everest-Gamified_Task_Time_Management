import React, { useState, useEffect, useCallback } from 'react';
import { 
  Flame, CheckCircle, Trash2, Settings, 
  Trophy, Layout, PlusCircle, X, RefreshCw, AlertTriangle, User,
  Clock, Mountain, Flag, LogIn, Compass
} from 'lucide-react';
import { Task, Category, Difficulty, AvatarId } from './types';
import { 
  DEFAULT_CATEGORIES, 
  DIFFICULTY_METERS, 
  SUMMIT_METERS, 
  ICON_MAP, 
  COLOR_CLASSES 
} from './constants';
import { MountainView } from './components/MountainView';
import { PixelClimber } from './components/Climber';
import { LeopardAvatar, OwlAvatar, YakAvatar, YetiAvatar } from './components/Avatars';

type AppMode = 'LANDING' | 'LOGIN' | 'SIGNUP' | 'MAIN';

const API_URL = 'api.php';

const App: React.FC = () => {
  const [appMode, setAppMode] = useState<AppMode>(() => {
    const savedAuth = localStorage.getItem('everest-auth');
    return savedAuth ? 'MAIN' : 'LANDING';
  });
  const [currentUser, setCurrentUser] = useState<string | null>(() => localStorage.getItem('everest-auth'));
  const [currentUserId, setCurrentUserId] = useState<number | null>(() => {
    const saved = localStorage.getItem('everest-user-id');
    return saved ? parseInt(saved) : null;
  });
  
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('everest-categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('everest-tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [altitude, setAltitude] = useState<number>(() => {
    const saved = localStorage.getItem('everest-altitude');
    return saved ? parseFloat(saved) : 0;
  });

  const [summitsCompleted, setSummitsCompleted] = useState<number>(() => {
    const saved = localStorage.getItem('everest-summits');
    return saved ? parseInt(saved) : 0;
  });

  const [avatarId, setAvatarId] = useState<AvatarId>(() => {
    const saved = localStorage.getItem('everest-avatar');
    return (saved as AvatarId) || 'climber';
  });

  const [totalFocusSeconds, setTotalFocusSeconds] = useState<number>(() => {
    const saved = localStorage.getItem('everest-total-focus-time');
    return saved ? parseInt(saved) : 0;
  });

  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [isStudying, setIsStudying] = useState(false);
  const [activeTab, setActiveTab] = useState<'tasks' | 'stats' | 'categories'>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState(categories[0]?.id || 'other');
  const [newTaskDifficulty, setNewTaskDifficulty] = useState<Difficulty>('Easy');

  const [showCatModal, setShowCatModal] = useState(false);
  const [catToDelete, setCatToDelete] = useState<Category | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('ClipboardCheck');
  const [newCatColor, setNewCatColor] = useState('cyan');

  // Funkce pro totální reset stavu na nulu (pro Guest a nové registrace)
  const resetStateToZero = useCallback(() => {
    setAltitude(0);
    setSummitsCompleted(0);
    setTotalFocusSeconds(0);
    setTasks([]);
    setCategories(DEFAULT_CATEGORIES);
    setAvatarId('climber');
    setSessionSeconds(0);
    setIsStudying(false);
    
    // Vyčištění lokálního úložiště pro progres
    localStorage.removeItem('everest-altitude');
    localStorage.removeItem('everest-summits');
    localStorage.removeItem('everest-tasks');
    localStorage.removeItem('everest-categories');
    localStorage.removeItem('everest-total-focus-time');
    localStorage.removeItem('everest-avatar');
  }, []);

  const syncWithSQL = useCallback(async () => {
    if (!currentUserId || currentUser === 'Guest') return;
    
    setIsSyncing(true);
    try {
      const response = await fetch(`${API_URL}?action=sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          altitude,
          summits: summitsCompleted,
          totalFocusSeconds,
          avatarId,
          categories,
          tasks
        })
      });
      if (!response.ok) throw new Error('Sync failed');
    } catch (err) {
      console.error('SQL Sync Error:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [currentUserId, currentUser, altitude, summitsCompleted, totalFocusSeconds, avatarId, categories, tasks]);

  useEffect(() => {
    if (appMode === 'MAIN') {
      localStorage.setItem('everest-categories', JSON.stringify(categories));
      localStorage.setItem('everest-tasks', JSON.stringify(tasks));
      localStorage.setItem('everest-altitude', altitude.toString());
      localStorage.setItem('everest-summits', summitsCompleted.toString());
      localStorage.setItem('everest-total-focus-time', totalFocusSeconds.toString());
      localStorage.setItem('everest-avatar', avatarId);
      localStorage.setItem('everest-user-id', currentUserId?.toString() || '');
    }
  }, [categories, tasks, altitude, summitsCompleted, totalFocusSeconds, avatarId, appMode, currentUserId]);

  useEffect(() => {
    if (appMode === 'MAIN' && currentUser !== 'Guest') {
      const timer = setInterval(() => syncWithSQL(), 30000);
      return () => clearInterval(timer);
    }
  }, [appMode, currentUser, syncWithSQL]);

  const addAltitude = useCallback((amount: number) => {
    setAltitude(prev => {
      const nextTotal = prev + amount;
      if (nextTotal >= SUMMIT_METERS) {
        const extraSummits = Math.floor(nextTotal / SUMMIT_METERS);
        setSummitsCompleted(s => s + extraSummits);
        return nextTotal % SUMMIT_METERS;
      }
      return nextTotal;
    });
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (isStudying) {
      interval = window.setInterval(() => {
        setSessionSeconds(prev => prev + 1);
        setTotalFocusSeconds(prev => {
          const nextTotal = prev + 1;
          if (nextTotal > 0 && nextTotal % 60 === 0) {
            addAltitude(1);
          }
          return nextTotal;
        });
      }, 1000);
    } else {
        setSessionSeconds(0);
    }
    return () => {
        if (interval) clearInterval(interval);
    };
  }, [isStudying, addAltitude]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const task: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      categoryId: newTaskCategory,
      difficulty: newTaskDifficulty,
      meters: DIFFICULTY_METERS[newTaskDifficulty],
      completed: false,
      createdAt: Date.now()
    };

    setTasks(prev => [task, ...prev]);
    setNewTaskTitle('');
  };

  const completeTask = useCallback((id: string, meters: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t));
    addAltitude(meters);
  }, [addAltitude]);

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const cat: Category = {
      id: Date.now().toString(),
      name: newCatName,
      icon: newCatIcon,
      color: newCatColor
    };
    setCategories(prev => [...prev, cat]);
    setNewCatName('');
    setShowCatModal(false);
  };

  const confirmDeleteCategory = () => {
    if (!catToDelete) return;
    if (categories.length > 1) {
      setCategories(prev => prev.filter(c => c.id !== catToDelete.id));
      if (newTaskCategory === catToDelete.id) {
        const remaining = categories.filter(c => c.id !== catToDelete.id);
        setNewTaskCategory(remaining[0]?.id || '');
      }
    }
    setCatToDelete(null);
  };

  const handleLogout = () => {
    if (currentUser !== 'Guest') syncWithSQL();
    localStorage.removeItem('everest-auth');
    localStorage.removeItem('everest-user-id');
    setAppMode('LANDING');
    setCurrentUser(null);
    setCurrentUserId(null);
    resetStateToZero(); // Po odhlášení vyčistíme lokální paměť
  };

  const handleGuestLogin = () => {
    resetStateToZero(); // Host začíná VŽDY od nuly
    setCurrentUser('Guest');
    setCurrentUserId(0);
    localStorage.setItem('everest-auth', 'Guest');
    localStorage.setItem('everest-user-id', '0');
    setAppMode('MAIN');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authUsername.trim() || !authPassword.trim()) {
      setAuthError('Missing credentials');
      return;
    }

    const action = appMode === 'SIGNUP' ? 'signup' : 'login';
    try {
      const response = await fetch(`${API_URL}?action=${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword })
      });

      // Zpracování chyby (v sandboxu to spadne sem, protože PHP neběží)
      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Server connection failed (PHP not running in preview)' }));
        throw new Error(err.error || 'Authentication failed');
      }

      const userData = await response.json();
      
      setCurrentUser(userData.username);
      setCurrentUserId(userData.id);
      localStorage.setItem('everest-auth', userData.username);
      localStorage.setItem('everest-user-id', userData.id.toString());

      if (action === 'login') {
        // Starý člen: Načteme jeho data z DB
        setAltitude(userData.altitude || 0);
        setSummitsCompleted(userData.summits || 0);
        setTotalFocusSeconds(userData.totalFocusSeconds || 0);
        setAvatarId(userData.avatarId || 'climber');
        if (userData.tasks) setTasks(userData.tasks);
        if (userData.categories) setCategories(userData.categories);
      } else {
        // Nový člen (Registrace): Začíná od nuly
        resetStateToZero();
      }

      setAppMode('MAIN');
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const formatTimeShort = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatFocusTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const AVATARS: { id: AvatarId; name: string; desc: string; component: React.ReactNode }[] = [
    { id: 'climber', name: 'Climber George', desc: 'Terrified of heights, driven by inner strength.', component: <PixelClimber variant="george" /> },
    { id: 'thomas', name: 'Climber Thomas', desc: 'Spiritual guide dedicated to the art of living.', component: <PixelClimber variant="thomas" /> },
    { id: 'yak', name: 'Expedition Yak', desc: 'Symbol of endurance and strength for heavy labor.', component: <YakAvatar /> },
    { id: 'yeti', name: 'Snow Yeti', desc: 'Mythic resident of Everest with icy blue eyes.', component: <YetiAvatar /> },
    { id: 'leopard', name: 'Snow Leopard', desc: 'Elegant and precise "ghost of the mountains".', component: <LeopardAvatar /> },
    { id: 'owl', name: 'Polar Owl', desc: 'Wise observer with sharp focus and pointy ears.', component: <OwlAvatar /> },
  ];

  const completedCount = tasks.filter(t => t.completed).length;

  // --- RENDERING --- (Zůstává vizuálně identický)
  if (appMode === 'LANDING') {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col items-center justify-center p-6 relative font-mono overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="snow" style={{ left: `${Math.random() * 100}%`, animationDuration: `${Math.random() * 8 + 5}s`, animationDelay: `${Math.random() * 5}s` }} />
        ))}
        
        <div className="max-w-md w-full z-10 space-y-12 text-center">
          <div className="space-y-4">
            <div className="inline-block p-4 bg-white text-black mb-4 pixel-border">
              <Mountain size={64} fill="currentColor" />
            </div>
            <h1 className="text-5xl font-black tracking-tighter uppercase leading-none">
              EVEREST
            </h1>
            <p className="text-blue-500 tracking-[0.3em] uppercase text-xs font-bold">SUMMIT YOUR GOALS</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <button 
              onClick={handleGuestLogin}
              className="group relative flex flex-col items-center gap-4 p-8 bg-slate-900 border-4 border-slate-800 hover:border-blue-500 transition-all shadow-[8px_8px_0px_0px_#1e293b] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              <Compass size={40} className="text-blue-400 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-black text-sm uppercase tracking-widest">Guest Expedition</p>
                <p className="text-[10px] text-slate-500 mt-2 uppercase">No registration required.</p>
              </div>
            </button>

            <button 
              onClick={() => setAppMode('LOGIN')}
              className="group relative flex flex-col items-center gap-4 p-8 bg-slate-900 border-4 border-slate-800 hover:border-emerald-500 transition-all shadow-[8px_8px_0px_0px_#1e293b] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              <LogIn size={40} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-black text-sm uppercase tracking-widest">Member Login</p>
                <p className="text-[10px] text-slate-500 mt-2 uppercase">Your progress and data are saved.</p>
              </div>
            </button>
          </div>
          
          <div className="pt-10">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-[0.2em]">Expedition Management System</p>
            <p className="text-[11px] text-slate-300 uppercase font-black tracking-[0.1em] mt-2">© 2026 Jakub Šlechta</p>
          </div>
        </div>
      </div>
    );
  }

  if (appMode === 'LOGIN' || appMode === 'SIGNUP') {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col items-center justify-center p-6 relative font-mono overflow-hidden">
        <div className="max-w-[380px] w-full z-10 bg-slate-900 border-4 border-slate-800 p-8 pixel-border relative">
          <button 
            onClick={() => { setAppMode('LANDING'); setAuthError(''); }}
            className="absolute top-4 right-4 text-slate-500 hover:text-white"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-8">
            <h2 className="text-xl font-black uppercase tracking-widest">
              {appMode === 'LOGIN' ? 'Expedition member' : 'Register Profile'}
            </h2>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-500">Climber</label>
              <input 
                type="text" 
                className="w-full bg-black border-2 border-slate-800 p-3 text-sm focus:border-blue-500 outline-none"
                placeholder="NICKNAME"
                value={authUsername}
                onChange={e => setAuthUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-500">password</label>
              <input 
                type="password" 
                className="w-full bg-black border-2 border-slate-800 p-3 text-sm focus:border-blue-500 outline-none"
                placeholder="********"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
              />
            </div>

            {authError && (
              <p className="text-[10px] text-rose-500 font-bold uppercase animate-pulse flex items-center gap-2">
                <AlertTriangle size={12} /> {authError}
              </p>
            )}

            <button 
              type="submit"
              className={`w-full py-4 text-xs font-black uppercase tracking-widest transition-all ${appMode === 'LOGIN' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'}`}
            >
              {appMode === 'LOGIN' ? 'INITIATE SESSION' : 'CREATE PROFILE'}
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-slate-800">
            <p className="text-[10px] text-slate-500 uppercase">
              {appMode === 'LOGIN' ? "Don't have a profile yet?" : "Already a member?"}
            </p>
            <button 
              onClick={() => { setAppMode(appMode === 'LOGIN' ? 'SIGNUP' : 'LOGIN'); setAuthError(''); }}
              className="text-[10px] text-blue-400 font-bold uppercase mt-2 hover:underline"
            >
              {appMode === 'LOGIN' ? 'create a new climber profile' : 'Return to Login'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 p-4 md:p-8 font-mono relative">
      {[...Array(30)].map((_, i) => (
        <div 
          key={i} 
          className="snow" 
          style={{ 
            left: `${Math.random() * 100}%`, 
            animationDuration: `${Math.random() * 8 + 5}s`,
            animationDelay: `${Math.random() * 5}s`,
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
          }} 
        />
      ))}

      <header className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-black tracking-[0.2em] uppercase bg-white text-black px-3 py-1 inline-flex items-center gap-3">
            <Mountain size={32} fill="currentColor" />
            EVEREST
          </h1>
          <p className="text-blue-500 mt-1 tracking-[0.3em] uppercase text-sm font-bold">SUMMIT YOUR GOALS</p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-slate-500 tracking-widest uppercase text-[10px] font-bold">CLIMBER: <span className="text-slate-300">{currentUser || 'GUEST'}</span></p>
            <span className="text-slate-700">|</span>
            <button onClick={handleLogout} className="text-slate-600 hover:text-rose-500 uppercase text-[10px] font-bold tracking-widest transition-colors">Abort Session</button>
            {isSyncing && (
              <div className="flex items-center gap-2 ml-4">
                <RefreshCw size={12} className="text-blue-500 animate-spin" />
                <span className="text-[8px] text-blue-500 font-black uppercase">SQL Syncing</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900 pixel-border p-4 flex items-center gap-4">
          <div className={`p-2 transition-all duration-300 ${isStudying ? 'bg-purple-500 animate-pulse shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'bg-slate-700'}`}>
            <Flame size={20} className="text-white" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Active Focus</p>
            <p className="text-lg font-bold text-white">{formatTimeShort(sessionSeconds)}</p>
          </div>
          <button 
            onClick={() => setIsStudying(!isStudying)}
            className={`px-4 py-2 font-bold text-xs uppercase transition-all ${isStudying ? 'bg-purple-900 text-purple-200 border-2 border-purple-500' : 'bg-blue-600 text-white shadow-[4px_4px_0px_0px_rgba(30,64,175,1)] hover:translate-y-1 hover:shadow-none'}`}
          >
            {isStudying ? 'CLIMBING...' : 'START CLIMB'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        <div className="lg:col-span-7">
          <div className="relative">
            <MountainView altitude={altitude} avatarId={avatarId} />
            {summitsCompleted > 0 && (
              <div 
                key={summitsCompleted}
                className="absolute top-8 right-8 bg-yellow-500 text-black px-3 py-1 flex flex-col items-center justify-center pixel-border z-30 animate-[bounce_1s_3]"
              >
                <Trophy size={16} />
                <p className="text-[8px] font-black uppercase tracking-widest mt-1">x{summitsCompleted} SUMMITS</p>
              </div>
            )}
          </div>

          <div className="mt-8 bg-slate-900 pixel-border p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-blue-500 underline underline-offset-8">New Quest Objective</h3>
                <button onClick={() => setShowCatModal(true)} className="flex items-center gap-2 text-[10px] text-blue-400 hover:text-blue-300 uppercase font-bold">
                    <PlusCircle size={14} /> Manage Categories
                </button>
            </div>
            
            <form onSubmit={addTask} className="space-y-4">
              <input 
                type="text" 
                placeholder="Write your quest title..." 
                className="w-full bg-black border-2 border-slate-800 p-3 focus:outline-none focus:border-blue-500 text-sm placeholder:text-slate-700"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
              />
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">CATEGORY</label>
                  <select 
                    className="bg-black border-2 border-slate-800 p-3 text-sm focus:border-blue-500 appearance-none outline-none"
                    value={newTaskCategory}
                    onChange={e => setNewTaskCategory(e.target.value)}
                  >
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Exp Magnitude</label>
                  <select 
                    className="bg-black border-2 border-slate-800 p-3 text-sm focus:border-blue-500 appearance-none outline-none"
                    value={newTaskDifficulty}
                    onChange={e => setNewTaskDifficulty(e.target.value as Difficulty)}
                  >
                    {Object.keys(DIFFICULTY_METERS).map(diff => (
                      <option key={diff} value={diff}>{diff} ({DIFFICULTY_METERS[diff as Difficulty]}m)</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                    <button type="submit" className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-3 text-xs uppercase shadow-[4px_4px_0px_0px_rgba(30,64,175,1)] transition-all">
                        ADD QUEST
                    </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 pixel-border h-full flex flex-col min-h-[500px]">
            <div className="flex bg-black">
              {[
                { id: 'tasks', icon: <Layout size={14} />, label: 'Quest Log' },
                { id: 'stats', icon: <Trophy size={14} />, label: 'EXPEDITION LOG' },
                { id: 'categories', icon: <Settings size={14} />, label: 'SETTINGS' }
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] border-b-4 transition-all ${activeTab === tab.id ? 'text-blue-500 border-blue-500 bg-blue-500/5' : 'text-slate-600 border-transparent hover:text-slate-400'}`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="p-6 overflow-y-auto max-h-[750px] bg-[#020617]/50 flex-1">
              {activeTab === 'tasks' ? (
                <div className="space-y-4">
                  {tasks.filter(t => !t.completed).length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-800 opacity-40">
                      <p className="text-xs uppercase font-bold tracking-widest">No active quests in the log.</p>
                    </div>
                  )}
                  {tasks.filter(t => !t.completed).map(task => {
                    const cat = categories.find(c => c.id === task.categoryId) || categories[0];
                    const colorSet = COLOR_CLASSES[cat?.color || 'blue'];
                    return (
                        <div key={task.id} className="bg-black border-2 border-slate-800 p-4 hover:border-blue-900 transition-all group relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-1 h-full ${colorSet.accent}`}></div>
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex gap-3">
                                    <div className={`p-2 border border-slate-700 ${colorSet.bg} ${colorSet.text}`}>
                                        {ICON_MAP[cat?.icon || 'Package']}
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-slate-300">{task.title}</p>
                                        <p className="text-[9px] text-blue-500 font-black uppercase mt-1">+{task.meters}M EXP</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => completeTask(task.id, task.meters)} className="bg-blue-900/30 text-blue-500 border border-blue-500 p-2 hover:bg-blue-500 transition-all">
                                        <CheckCircle size={16} />
                                    </button>
                                    <button onClick={() => deleteTask(task.id)} className="bg-purple-900/30 text-purple-400 border border-purple-800 p-2 opacity-0 group-hover:opacity-100 transition-all">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                  })}
                </div>
              ) : activeTab === 'stats' ? (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 border-b border-slate-800 pb-2">Expedition Progress</h3>
                    {categories.map((cat) => {
                      const catTasks = tasks.filter(t => t.categoryId === cat.id && t.completed);
                      const catMeters = catTasks.reduce((sum, t) => sum + t.meters, 0);
                      const level = Math.floor(catMeters / 1000) + 1;
                      const progress = (catMeters % 1000) / 10;
                      const colorSet = COLOR_CLASSES[cat.color];
                      return (
                        <div key={cat.id} className="bg-black/40 border border-slate-800 p-4">
                          <div className="mb-3">
                            <div className="flex justify-between items-center h-6">
                              <div className="flex items-center gap-3">
                                <span className={`${colorSet.text}`}>{ICON_MAP[cat.icon]}</span>
                                <span className="text-xs font-black uppercase tracking-widest">{cat.name}</span>
                              </div>
                              <span className={`text-[10px] font-black border-2 ${colorSet.border} ${colorSet.text} px-2 py-0.5 inline-flex items-center justify-center leading-none`}>
                                Lvl {level}
                              </span>
                            </div>
                          </div>
                          <div className="h-3 bg-slate-900 border border-slate-800 p-0.5">
                            <div className={`h-full ${colorSet.accent} transition-all duration-1000`} style={{ width: `${progress}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-6 pt-4 border-t border-slate-800">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Expedition Records</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-black border-2 border-slate-800 p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[110px]">
                          <div className="flex items-center gap-2 text-blue-500">
                              <Mountain size={16} />
                              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Altitude</span>
                          </div>
                          <p className="text-xl font-black text-white">{Math.round(altitude)}M</p>
                        </div>
                        <div className="bg-black border-2 border-slate-800 p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[110px] border-yellow-900/50">
                          <div className="flex items-center gap-2 text-yellow-500">
                              <Trophy size={16} />
                              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Everests Conquered</span>
                          </div>
                          <p className="text-xl font-black text-white">{summitsCompleted}</p>
                        </div>
                        <div className="bg-black border-2 border-slate-800 p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[110px]">
                          <div className="flex items-center gap-2 text-purple-500">
                              <Clock size={16} />
                              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Focus Time</span>
                          </div>
                          <p className="text-xl font-black text-white">{formatFocusTime(totalFocusSeconds)}</p>
                        </div>
                        <div className="bg-black border-2 border-slate-800 p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[110px]">
                          <div className="flex items-center gap-2 text-emerald-500">
                              <Flag size={16} />
                              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Quests Done</span>
                          </div>
                          <p className="text-xl font-black text-white">{completedCount}</p>
                        </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-blue-500 flex items-center gap-2">
                           <User size={14} /> Choose Your Character
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                            {AVATARS.map(avatar => (
                                <button 
                                    key={avatar.id}
                                    onClick={() => setAvatarId(avatar.id)}
                                    className={`flex items-center gap-4 p-4 border-2 transition-all text-left ${avatarId === avatar.id ? 'bg-blue-900/20 border-blue-500' : 'bg-black border-slate-800 hover:border-slate-700'}`}
                                >
                                    <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-slate-900 border border-slate-800">
                                        <div className="scale-[1.2]">{avatar.component}</div>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-black uppercase text-white tracking-widest">{avatar.name}</p>
                                        <p className="text-[9px] text-slate-500 uppercase mt-1 leading-tight">{avatar.desc}</p>
                                    </div>
                                    {avatarId === avatar.id && <CheckCircle size={16} className="text-blue-500" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-800">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Manage Categories</h3>
                        <div className="space-y-2 mb-6">
                            {categories.map(cat => (
                                <div key={cat.id} className="flex items-center justify-between p-3 bg-black/40 border border-slate-800 group">
                                    <div className="flex items-center gap-3">
                                        <div className={`${COLOR_CLASSES[cat.color].text}`}>{ICON_MAP[cat.icon]}</div>
                                        <span className="text-xs uppercase font-bold text-slate-300">{cat.name}</span>
                                    </div>
                                    <button onClick={() => setCatToDelete(cat)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-600 hover:text-purple-500 transition-all">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setShowResetConfirm(true)} className="w-full bg-purple-900/20 border-2 border-purple-900 text-purple-400 hover:bg-purple-900 hover:text-white font-bold py-3 text-[10px] uppercase flex items-center justify-center gap-2 transition-all">
                            <RefreshCw size={14} /> RESET PROGRESS
                        </button>
                    </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showResetConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-slate-900 pixel-border p-6 w-full max-w-[360px] text-center">
                <h3 className="text-sm font-black text-white uppercase mb-4">Full Progress Reset?</h3>
                <div className="flex gap-4">
                    <button onClick={() => setShowResetConfirm(false)} className="flex-1 bg-slate-800 py-3 text-[10px] uppercase">CANCEL</button>
                    <button onClick={() => { resetStateToZero(); setShowResetConfirm(false); }} className="flex-1 bg-purple-700 py-3 text-[10px] uppercase">RESET ALL</button>
                </div>
            </div>
        </div>
      )}

      {catToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-slate-900 pixel-border p-6 w-full max-w-[360px] text-center">
                <h3 className="text-sm font-black text-white uppercase mb-4">Delete Category?</h3>
                <div className="flex gap-4">
                    <button onClick={() => setCatToDelete(null)} className="flex-1 bg-slate-800 py-3 text-[10px] uppercase">CANCEL</button>
                    <button onClick={confirmDeleteCategory} className="flex-1 bg-purple-700 py-3 text-[10px] uppercase">DELETE</button>
                </div>
            </div>
        </div>
      )}

      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 pixel-border p-6 w-full max-w-[360px]">
                <div className="flex justify-between items-center mb-6 border-b-2 border-slate-800 pb-4">
                    <h3 className="text-xs font-bold text-blue-400 uppercase">Add Category</h3>
                    <button onClick={() => setShowCatModal(false)}><X size={20} /></button>
                </div>
                <div className="space-y-6">
                    <input type="text" placeholder="Name..." className="w-full bg-black border-2 border-slate-800 p-3 text-sm focus:border-blue-500 outline-none uppercase" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
                    <div className="grid grid-cols-4 gap-2">
                        {Object.keys(ICON_MAP).map(iconName => (
                            <button key={iconName} onClick={() => setNewCatIcon(iconName)} className={`p-3 border-2 ${newCatIcon === iconName ? 'border-blue-500 bg-blue-500/10' : 'border-slate-800'}`}>
                                {ICON_MAP[iconName]}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                        {Object.keys(COLOR_CLASSES).map(colorKey => (
                            <button key={colorKey} onClick={() => setNewCatColor(colorKey)} className={`aspect-square border-2 ${COLOR_CLASSES[colorKey].accent} ${newCatColor === colorKey ? 'ring-2 ring-white border-white' : 'border-slate-800'}`} />
                        ))}
                    </div>
                    <button onClick={addCategory} className="w-full bg-blue-600 py-3 text-xs uppercase font-bold">CREATE</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;