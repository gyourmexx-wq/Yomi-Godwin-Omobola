import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Loader2, Printer } from 'lucide-react';
import { getStepByStepSolution } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

export default function AlgebraSolver({ isDark }: Props) {
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [operation, setOperation] = useState<'solve' | 'simplify' | 'expand' | 'factor'>('solve');
  const [solveFor, setSolveFor] = useState('x');

  const handleSolve = async () => {
    if (!problem.trim()) return;
    setIsLoading(true);
    setSolution('');
    
    try {
      const result = await getStepByStepSolution(problem, 'algebra', operation, operation === 'solve' ? solveFor : undefined);
      if (result && !result.includes("Sorry, I couldn't generate")) {
        setSolution(result);
        
        if (auth.currentUser) {
          const path = 'history';
          try {
            await addDoc(collection(db, path), {
              userId: auth.currentUser.uid,
              type: 'algebra',
              input: `${operation.toUpperCase()}: ${problem}`,
              output: 'Step-by-step solution generated',
              steps: result,
              timestamp: new Date().toISOString()
            });
          } catch (historyError) {
            handleFirestoreError(historyError, OperationType.WRITE, path);
          }
        }
      } else {
        setSolution(result || "Failed to generate a solution. Please check your connection or API key.");
      }
    } catch (error) {
      console.error('Solve error:', error);
      setSolution("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const operations = [
    { id: 'solve', label: 'Solve' },
    { id: 'simplify', label: 'Simplify' },
    { id: 'expand', label: 'Expand' },
    { id: 'factor', label: 'Factor' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-serif italic">Algebra Solver</h2>
        <p className="opacity-60">Enter any algebraic expression, equation, or system of equations to solve.</p>
      </div>

      <div className="flex gap-2">
        {operations.map((op) => (
          <button
            key={op.id}
            onClick={() => setOperation(op.id as any)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium uppercase tracking-widest border transition-all",
              operation === op.id
                ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                : (isDark ? "border-white/10 text-white/50 hover:border-white/30" : "border-black/5 text-black/50 hover:border-black/20")
            )}
          >
            {op.label}
          </button>
        ))}
      </div>

      <div className={cn(
        "p-6 rounded-3xl border shadow-xl transition-all",
        isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
      )}>
        <div className="space-y-4">
          {operation === 'solve' && (
            <div className="flex items-center gap-4 mb-4">
              <label className="text-sm font-medium opacity-60">Solve for:</label>
              <input 
                type="text"
                value={solveFor}
                onChange={(e) => setSolveFor(e.target.value)}
                placeholder="e.g., x"
                className={cn(
                  "w-20 px-3 py-1 rounded-lg bg-transparent border-2 focus:outline-none transition-all text-center",
                  isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                )}
              />
            </div>
          )}
          
          <div className="relative">
            <textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder={
                operation === 'solve' ? "e.g., 2x^2 + 5x - 3 = 0" :
                operation === 'simplify' ? "e.g., (x^2 - 1) / (x - 1)" :
                operation === 'expand' ? "e.g., (x + 2)(x - 3)" :
                "e.g., x^2 - 5x + 6"
              }
              className={cn(
                "w-full h-32 p-4 rounded-2xl bg-transparent border-2 focus:outline-none transition-all resize-none text-lg",
                isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
              )}
            />
            <button
              onClick={handleSolve}
              disabled={isLoading || !problem.trim()}
              className={cn(
                "absolute bottom-4 right-4 p-3 rounded-xl transition-all flex items-center gap-2",
                isLoading || !problem.trim() 
                  ? "bg-gray-500/20 text-gray-500 cursor-not-allowed"
                  : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
              )}
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              <span className="font-medium capitalize">{operation}</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {solution && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "p-8 rounded-3xl border shadow-xl prose prose-indigo max-w-none",
              isDark ? "bg-[#111] border-white/10 prose-invert" : "bg-white border-black/5"
            )}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-indigo-500">
                <Sparkles size={20} />
                <span className="font-medium uppercase tracking-widest text-xs">Step-by-Step Solution</span>
              </div>
              <button 
                onClick={() => window.print()}
                className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors opacity-50 hover:opacity-100"
                title="Print Solution"
              >
                <Printer size={18} />
              </button>
            </div>
            <ReactMarkdown>{solution}</ReactMarkdown>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
