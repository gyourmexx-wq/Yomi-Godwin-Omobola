import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Trash2, Clock, ChevronRight, Calculator, Variable, Shapes, LineChart, ArrowLeftRight, Sigma, Printer } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

interface Calculation {
  id: string;
  type: string;
  input: string;
  output: string;
  steps?: string;
  timestamp: string;
}

const TYPE_ICONS: Record<string, any> = {
  basic: Calculator,
  algebra: Variable,
  geometry: Shapes,
  graph: LineChart,
  unit: ArrowLeftRight,
  advanced: Sigma,
};

export default function History({ isDark }: Props) {
  const [history, setHistory] = useState<Calculation[]>([]);
  const [selected, setSelected] = useState<Calculation | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'history'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Calculation));
      setHistory(docs);
    }, (error) => {
      console.error("Firestore error:", error);
    });

    return unsubscribe;
  }, []);

  const deleteItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteDoc(doc(db, 'history', id));
    if (selected?.id === id) setSelected(null);
  };

  if (!auth.currentUser) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
        <Clock size={48} />
        <p className="text-xl font-serif italic">Sign in to view your calculation history</p>
      </div>
    );
  }

  return (
    <div className="h-full grid lg:grid-cols-[1fr,1.5fr] gap-8 relative">
      <div className={cn(
        "space-y-6 overflow-auto pr-2",
        selected ? "hidden lg:block" : "block"
      )}>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif italic">History</h2>
          <p className="opacity-60">Your recent calculations and solutions.</p>
        </div>

        <div className="space-y-3">
          {history.map((item) => {
            const Icon = TYPE_ICONS[item.type] || Calculator;
            return (
              <motion.div
                layout
                key={item.id}
                onClick={() => setSelected(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelected(item)}
                className={cn(
                  "w-full p-4 rounded-2xl border text-left transition-all group relative overflow-hidden cursor-pointer",
                  selected?.id === item.id
                    ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                    : (isDark ? "bg-[#111] border-white/10 hover:border-white/20" : "bg-white border-black/5 hover:border-black/10")
                )}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Icon size={16} className="opacity-50" />
                  <span className="text-[10px] uppercase tracking-widest font-bold opacity-50">
                    {item.type} • {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="font-medium truncate pr-8">{item.input}</div>
                <div className={cn("text-sm opacity-60 truncate", selected?.id === item.id ? "text-black/70" : "")}>
                  {item.output}
                </div>
                
                <button
                  onClick={(e) => deleteItem(item.id, e)}
                  className={cn(
                    "absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all",
                    selected?.id === item.id ? "hover:bg-black/10 text-black" : "hover:bg-red-500/10 text-red-500"
                  )}
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            );
          })}
          {history.length === 0 && (
            <div className="text-center py-12 opacity-30 italic">No history found</div>
          )}
        </div>
      </div>

      <div className={cn(
        "h-full overflow-auto",
        selected ? "block" : "hidden lg:block"
      )}>
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={cn(
                "p-6 sm:p-8 rounded-3xl border shadow-xl min-h-full space-y-8 relative",
                isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
              )}
            >
              <button 
                onClick={() => setSelected(null)}
                className="lg:hidden absolute top-4 left-4 p-2 rounded-lg bg-black/5 dark:bg-white/5"
              >
                <ChevronRight className="rotate-180" size={20} />
              </button>

              <div className="flex justify-between items-start pt-8 lg:pt-0">
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50">Input</div>
                  <div className="text-2xl font-light tracking-tight">{selected.input}</div>
                </div>
                <button 
                  onClick={() => window.print()}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors opacity-50 hover:opacity-100"
                  title="Print Record"
                >
                  <Printer size={18} />
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-widest opacity-50">Result</div>
                <div className="text-3xl font-medium text-indigo-500">{selected.output}</div>
              </div>

              {selected.steps && (
                <div className="space-y-4 pt-8 border-t dark:border-white/10 border-black/5">
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50">Step-by-Step Solution</div>
                  <div className={cn("prose prose-indigo max-w-none", isDark ? "prose-invert" : "")}>
                    <ReactMarkdown>{selected.steps}</ReactMarkdown>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className={cn(
              "h-full rounded-3xl border border-dashed flex items-center justify-center opacity-30 italic",
              isDark ? "border-white/10" : "border-black/10"
            )}>
              Select a calculation to view details
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
