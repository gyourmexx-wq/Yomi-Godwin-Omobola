import { useState, useEffect } from 'react';
import { 
  Calculator as CalcIcon, 
  Variable, 
  Shapes, 
  LineChart, 
  ArrowLeftRight, 
  Sigma, 
  History as HistoryIcon,
  HelpCircle,
  Dumbbell,
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogOut,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInWithGoogle, logout, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Components (to be created)
import BasicCalculator from './components/BasicCalculator';
import AlgebraSolver from './components/AlgebraSolver';
import GeometryCalculator from './components/GeometryCalculator';
import GraphPlotter from './components/GraphPlotter';
import UnitConverter from './components/UnitConverter';
import AdvancedMath from './components/AdvancedMath';
import History from './components/History';
import Tutorials from './components/Tutorials';
import PracticeProblems from './components/PracticeProblems';
import MathChatbot from './components/MathChatbot';
import AuthModal from './components/AuthModal';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Mode = 'basic' | 'algebra' | 'geometry' | 'graph' | 'unit' | 'advanced' | 'history' | 'tutorials' | 'practice';

export default function App() {
  const [mode, setMode] = useState<Mode>('basic');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const path = `users/${user.uid}`;
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (!userDoc.exists()) {
            await setDoc(doc(db, 'users', user.uid), {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              theme: 'light',
              createdAt: new Date().toISOString()
            });
          } else {
            setIsDark(userDoc.data()?.theme === 'dark');
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, path);
        }
      }
    });
    return unsubscribe;
  }, []);

  const toggleTheme = async () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (user) {
      const path = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), { theme: newDark ? 'dark' : 'light' }, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const navItems = [
    { id: 'basic', label: 'Calculator', icon: CalcIcon },
    { id: 'algebra', label: 'Algebra', icon: Variable },
    { id: 'geometry', label: 'Geometry', icon: Shapes },
    { id: 'graph', label: 'Graphing', icon: LineChart },
    { id: 'unit', label: 'Unit Converter', icon: ArrowLeftRight },
    { id: 'advanced', label: 'Advanced', icon: Sigma },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'practice', label: 'Practice', icon: Dumbbell },
    { id: 'tutorials', label: 'Tutorials', icon: HelpCircle },
  ];

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center justify-between">
        {(isSidebarOpen || isMobileMenuOpen) && (
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-serif italic tracking-tight"
          >
            Mathematique
          </motion.h1>
        )}
        <button 
          onClick={() => isMobileMenuOpen ? setIsMobileMenuOpen(false) : setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors lg:block hidden"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <button 
          onClick={() => setIsMobileMenuOpen(false)}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors lg:hidden block"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setMode(item.id as Mode);
              setIsMobileMenuOpen(false);
            }}
            className={cn(
              "w-full flex items-center gap-4 p-3 rounded-xl transition-all group",
              mode === item.id 
                ? (isDark ? "bg-white text-black" : "bg-black text-white")
                : (isDark ? "hover:bg-white/5" : "hover:bg-black/5")
            )}
          >
            <item.icon size={20} className={cn(
              "shrink-0",
              mode === item.id ? "" : "opacity-60 group-hover:opacity-100"
            )} />
            {(isSidebarOpen || isMobileMenuOpen) && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-medium text-sm"
              >
                {item.label}
              </motion.span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t dark:border-white/10 border-black/5 space-y-2">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
          {(isSidebarOpen || isMobileMenuOpen) && <span className="text-sm font-medium">Theme</span>}
        </button>

        {user ? (
          <div className="space-y-2">
            <div className="flex items-center gap-4 p-3">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
              ) : (
                <User size={20} />
              )}
              {(isSidebarOpen || isMobileMenuOpen) && (
                <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-medium truncate">{user.displayName}</span>
                  <span className="text-xs opacity-50 truncate">{user.email}</span>
                </div>
              )}
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-red-500/10 text-red-500 transition-colors"
            >
              <LogOut size={20} />
              {(isSidebarOpen || isMobileMenuOpen) && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="w-full flex items-center gap-4 p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
          >
            <LogIn size={20} />
            {(isSidebarOpen || isMobileMenuOpen) && <span className="text-sm font-medium">Sign In / Up</span>}
          </button>
        )}
      </div>
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        isDark={isDark} 
      />
    </>
  );

  return (
    <div className={cn(
      "min-h-screen flex flex-col lg:flex-row transition-colors duration-300",
      isDark ? "bg-[#0a0a0a] text-white" : "bg-[#f5f5f5] text-gray-900"
    )}>
      {/* Mobile Header */}
      <header className={cn(
        "lg:hidden flex items-center justify-between p-4 border-b sticky top-0 z-40 backdrop-blur-md",
        isDark ? "bg-[#0a0a0a]/80 border-white/10" : "bg-[#f5f5f5]/80 border-black/5"
      )}>
        <h1 className="text-lg font-serif italic">Mathematique</h1>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 z-[60] lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "fixed inset-y-0 left-0 w-[280px] z-[70] flex flex-col lg:hidden shadow-2xl",
              isDark ? "bg-[#111] border-r border-white/10" : "bg-white border-r border-black/5"
            )}
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className={cn(
          "border-r lg:flex flex-col z-50 sticky top-0 h-screen hidden",
          isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
        )}
      >
        <SidebarContent />
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto"
          >
            {mode === 'basic' && <BasicCalculator isDark={isDark} />}
            {mode === 'algebra' && <AlgebraSolver isDark={isDark} />}
            {mode === 'geometry' && <GeometryCalculator isDark={isDark} />}
            {mode === 'graph' && <GraphPlotter isDark={isDark} />}
            {mode === 'unit' && <UnitConverter isDark={isDark} />}
            {mode === 'advanced' && <AdvancedMath isDark={isDark} />}
            {mode === 'history' && <History isDark={isDark} />}
            {mode === 'practice' && <PracticeProblems isDark={isDark} />}
            {mode === 'tutorials' && <Tutorials isDark={isDark} />}
          </motion.div>
        </AnimatePresence>
        
        {/* Global Chatbot */}
        <MathChatbot isDark={isDark} />
      </main>
    </div>
  );
}
