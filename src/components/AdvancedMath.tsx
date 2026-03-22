import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Loader2, Grid, FunctionSquare, BarChart3, Printer } from 'lucide-react';
import FormulaSheet from './FormulaSheet';
import { getStepByStepSolution } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

type AdvancedMode = 'matrix' | 'calculus' | 'statistics';

export default function AdvancedMath({ isDark }: Props) {
  const [subMode, setSubMode] = useState<AdvancedMode>('calculus');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSolve = async () => {
    if (!problem.trim()) return;
    setIsLoading(true);
    setSolution('');
    const result = await getStepByStepSolution(problem, subMode);
    setSolution(result || '');
    setIsLoading(false);
  };

  const tabs = [
    { id: 'calculus', label: 'Calculus', icon: FunctionSquare, desc: 'Derivatives, Integrals, Limits, Series' },
    { id: 'matrix', label: 'Linear Algebra', icon: Grid, desc: 'Matrix operations, Determinants, Eigenvalues' },
    { id: 'statistics', label: 'Statistics', icon: BarChart3, desc: 'Probability, Distributions, Data Analysis' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-serif italic">Advanced Mathematics</h2>
        <p className="opacity-60">Professional tools for higher-level mathematical analysis.</p>
      </div>

      <FormulaSheet type="advanced" isDark={isDark} />

      <div className="grid md:grid-cols-3 gap-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setSubMode(tab.id as AdvancedMode);
              setSolution('');
            }}
            className={cn(
              "p-6 rounded-3xl border text-left transition-all space-y-3",
              subMode === tab.id
                ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                : (isDark ? "bg-[#111] border-white/10 hover:border-white/30" : "bg-white border-black/5 hover:border-black/20")
            )}
          >
            <tab.icon size={24} />
            <div>
              <div className="text-sm font-bold uppercase tracking-widest">{tab.label}</div>
              <div className={cn("text-xs opacity-50 mt-1", subMode === tab.id ? "text-black/70" : "")}>{tab.desc}</div>
            </div>
          </button>
        ))}
      </div>

      <div className={cn(
        "p-8 rounded-3xl border shadow-xl space-y-6",
        isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
      )}>
        <div className="space-y-2">
          <label className="text-xs font-medium uppercase tracking-widest opacity-50">Describe the problem</label>
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder={
              subMode === 'calculus' ? "e.g., Find the derivative of sin(x^2) * e^x" :
              subMode === 'matrix' ? "e.g., Find the inverse of [[1, 2], [3, 4]]" :
              "e.g., Calculate the standard deviation of [12, 15, 18, 22, 25]"
            }
            className={cn(
              "w-full h-32 p-4 rounded-2xl bg-transparent border-2 focus:outline-none transition-all resize-none text-lg",
              isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
            )}
          />
        </div>
        <button
          onClick={handleSolve}
          disabled={isLoading || !problem.trim()}
          className={cn(
            "w-full py-4 rounded-xl transition-all flex items-center justify-center gap-2",
            isLoading || !problem.trim() 
              ? "bg-gray-500/20 text-gray-500 cursor-not-allowed"
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
          )}
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          <span className="font-medium">Analyze & Solve</span>
        </button>
      </div>

      <AnimatePresence>
        {solution && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "p-10 rounded-3xl border shadow-2xl prose prose-indigo max-w-none",
              isDark ? "bg-[#111] border-white/10 prose-invert" : "bg-white border-black/5"
            )}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2 text-indigo-500">
                <Sparkles size={20} />
                <span className="font-medium uppercase tracking-widest text-xs">Mathematical Analysis</span>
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
