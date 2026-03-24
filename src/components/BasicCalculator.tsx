import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check } from 'lucide-react';
import math, { formatResult } from '../lib/math';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

export default function BasicCalculator({ isDark }: Props) {
  const [display, setDisplay] = useState('0');
  const [isScientific, setIsScientific] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    if (display === 'Error' || display === '0') return;
    try {
      await navigator.clipboard.writeText(display);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleAction = async (action: string) => {
    if (action === 'C') {
      setDisplay('0');
    } else if (action === '=') {
      try {
        const result = math.evaluate(display);
        const formatted = formatResult(result);
        
        // Save to history if logged in
        if (auth.currentUser) {
          const path = 'history';
          try {
            await addDoc(collection(db, path), {
              userId: auth.currentUser.uid,
              type: 'basic',
              input: display,
              output: formatted,
              timestamp: new Date().toISOString()
            });
          } catch (historyError) {
            handleFirestoreError(historyError, OperationType.WRITE, path);
          }
        }
        
        setDisplay(formatted);
      } catch (error) {
        setDisplay('Error');
      }
    } else {
      setDisplay(prev => prev === '0' || prev === 'Error' ? action : prev + action);
    }
  };

  const buttons = [
    ['C', '(', ')', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'pi', '=']
  ];

  const scientificButtons = [
    ['sin', 'cos', 'tan', 'log'],
    ['asin', 'acos', 'atan', 'ln'],
    ['sqrt', 'pow', 'exp', 'abs'],
    ['fact', 'mod', 'e', '^']
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-4">
      <div className={cn(
        "w-full max-w-md p-4 sm:p-6 rounded-3xl shadow-2xl border transition-all",
        isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
      )}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-medium opacity-50 uppercase tracking-widest">Calculator</h2>
          <button 
            onClick={() => setIsScientific(!isScientific)}
            className={cn(
              "text-xs px-3 py-1 rounded-full border transition-all",
              isScientific 
                ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                : (isDark ? "border-white/20 text-white/60" : "border-black/20 text-black/60")
            )}
          >
            {isScientific ? 'Scientific' : 'Basic'}
          </button>
        </div>

        <div className={cn(
          "mb-6 p-4 rounded-2xl text-right overflow-hidden relative group",
          isDark ? "bg-black/40" : "bg-gray-50"
        )}>
          <div className="text-[10px] sm:text-xs opacity-50 mb-1 h-4 overflow-hidden whitespace-nowrap">
            {display !== '0' ? display : ''}
          </div>
          <div className="text-3xl sm:text-4xl font-light tracking-tight truncate">
            {display}
          </div>
          
          <button
            onClick={copyToClipboard}
            className={cn(
              "absolute left-4 bottom-4 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100",
              isDark ? "hover:bg-white/10 text-white/50 hover:text-white" : "hover:bg-black/5 text-black/40 hover:text-black",
              isCopied && "opacity-100 text-emerald-500"
            )}
            title="Copy to clipboard"
          >
            <AnimatePresence mode="wait">
              {isCopied ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                >
                  <Check size={16} />
                </motion.div>
              ) : (
                <motion.div
                  key="copy"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                >
                  <Copy size={16} />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {isScientific && scientificButtons.flat().map((btn) => (
            <CalcButton 
              key={btn} 
              label={btn} 
              onClick={() => {
                if (['e', 'pi'].includes(btn)) {
                  handleAction(btn);
                } else if (['^'].includes(btn)) {
                  handleAction(btn);
                } else if (btn === 'fact') {
                  handleAction('factorial(');
                } else {
                  handleAction(btn + '(');
                }
              }} 
              isDark={isDark} 
              isSci 
            />
          ))}
          {buttons.flat().map((btn) => (
            <CalcButton 
              key={btn} 
              label={btn} 
              onClick={() => handleAction(btn)} 
              isDark={isDark}
              variant={['/', '*', '-', '+', '='].includes(btn) ? 'accent' : btn === 'C' ? 'danger' : 'default'}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CalcButton({ label, onClick, isDark, variant = 'default', isSci = false }: { 
  label: string, 
  onClick: () => void, 
  isDark: boolean,
  variant?: 'default' | 'accent' | 'danger',
  isSci?: boolean
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "h-12 sm:h-14 rounded-2xl text-base sm:text-lg font-medium transition-all flex items-center justify-center",
        isSci ? "text-[10px] sm:text-sm" : "",
        variant === 'default' && (isDark ? "bg-white/5 hover:bg-white/10 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-900"),
        variant === 'accent' && "bg-indigo-600 hover:bg-indigo-700 text-white",
        variant === 'danger' && "bg-red-500/10 hover:bg-red-500/20 text-red-500"
      )}
    >
      {label}
    </motion.button>
  );
}
