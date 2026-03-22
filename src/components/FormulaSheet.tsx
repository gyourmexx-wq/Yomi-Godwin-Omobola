import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, BookOpen, Hash, Ruler, Box, Sigma, Variable } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Formula {
  name: string;
  formula: string;
  description?: string;
}

interface Category {
  id: string;
  title: string;
  icon: any;
  formulas: Formula[];
}

const FORMULAS: Record<string, Category[]> = {
  geometry: [
    {
      id: '2d',
      title: '2D Shapes',
      icon: Ruler,
      formulas: [
        { name: 'Circle Area', formula: 'A = πr²', description: 'Area of a circle' },
        { name: 'Circle Circumference', formula: 'C = 2πr', description: 'Perimeter of a circle' },
        { name: 'Triangle Area', formula: 'A = ½bh', description: 'Base times height over two' },
        { name: 'Rectangle Area', formula: 'A = lw', description: 'Length times width' },
      ]
    },
    {
      id: '3d',
      title: '3D Shapes',
      icon: Box,
      formulas: [
        { name: 'Sphere Volume', formula: 'V = 4/3πr³', description: 'Volume of a sphere' },
        { name: 'Sphere Surface Area', formula: 'A = 4πr²', description: 'Surface area of a sphere' },
        { name: 'Cylinder Volume', formula: 'V = πr²h', description: 'Volume of a cylinder' },
        { name: 'Cube Volume', formula: 'V = s³', description: 'Side cubed' },
      ]
    }
  ],
  advanced: [
    {
      id: 'calculus',
      title: 'Calculus',
      icon: Sigma,
      formulas: [
        { name: 'Power Rule', formula: 'd/dx(xⁿ) = nxⁿ⁻¹', description: 'Derivative of a power' },
        { name: 'Product Rule', formula: '(uv)\' = u\'v + uv\'', description: 'Derivative of a product' },
        { name: 'Chain Rule', formula: 'd/dx[f(g(x))] = f\'(g(x))g\'(x)', description: 'Derivative of composite function' },
        { name: 'Fundamental Theorem', formula: '∫ₐᵇ f(x)dx = F(b) - F(a)', description: 'Definite integral' },
      ]
    },
    {
      id: 'algebra',
      title: 'Linear Algebra',
      icon: Variable,
      formulas: [
        { name: 'Determinant (2x2)', formula: 'det(A) = ad - bc', description: 'For matrix [[a,b],[c,d]]' },
        { name: 'Matrix Inverse', formula: 'A⁻¹ = 1/det(A) * adj(A)', description: 'Inverse of a matrix' },
        { name: 'Dot Product', formula: 'a·b = Σ aᵢbᵢ', description: 'Sum of products of components' },
      ]
    },
    {
      id: 'stats',
      title: 'Statistics',
      icon: Hash,
      formulas: [
        { name: 'Mean', formula: 'μ = (Σxᵢ) / n', description: 'Average value' },
        { name: 'Standard Deviation', formula: 'σ = √[Σ(xᵢ-μ)² / n]', description: 'Measure of variation' },
        { name: 'Variance', formula: 'σ²', description: 'Square of standard deviation' },
      ]
    }
  ]
};

interface Props {
  type: 'geometry' | 'advanced';
  isDark: boolean;
}

export default function FormulaSheet({ type, isDark }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const categories = FORMULAS[type];

  return (
    <div className="w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-2xl border transition-all",
          isDark 
            ? "bg-white/5 border-white/10 hover:bg-white/10" 
            : "bg-black/5 border-black/5 hover:bg-black/10"
        )}
      >
        <div className="flex items-center gap-3">
          <BookOpen size={20} className="text-indigo-500" />
          <span className="font-medium uppercase tracking-widest text-xs">Formula Reference Guide</span>
        </div>
        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-3">
              {categories.map((cat) => (
                <div 
                  key={cat.id}
                  className={cn(
                    "rounded-2xl border overflow-hidden",
                    isDark ? "border-white/5 bg-white/2" : "border-black/5 bg-black/2"
                  )}
                >
                  <button
                    onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <cat.icon size={16} className="opacity-50" />
                      <span className="text-sm font-medium">{cat.title}</span>
                    </div>
                    {expandedCategory === cat.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  <AnimatePresence>
                    {expandedCategory === cat.id && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 pt-0 grid gap-3">
                          {cat.formulas.map((f, i) => (
                            <div 
                              key={i}
                              className={cn(
                                "p-3 rounded-xl border",
                                isDark ? "bg-black/20 border-white/5" : "bg-white/50 border-black/5"
                              )}
                            >
                              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1 mb-1">
                                <span className="text-[10px] font-bold uppercase tracking-tighter opacity-40">{f.name}</span>
                                <code className="text-indigo-500 font-mono text-xs sm:text-sm break-all">{f.formula}</code>
                              </div>
                              {f.description && (
                                <p className="text-[10px] opacity-50 italic">{f.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
