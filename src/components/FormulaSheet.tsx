import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, BookOpen, Hash, Ruler, Box, Sigma, Variable, Brain, DollarSign, Grid } from 'lucide-react';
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
  general: [
    {
      id: 'arithmetic_gen',
      title: 'Arithmetic & Numbers',
      icon: Hash,
      formulas: [
        { name: 'Percentage Change', formula: '((New - Old) / Old) * 100', description: 'Increase or decrease' },
        { name: 'Ratio', formula: 'a : b = a / b', description: 'Comparison of two quantities' },
        { name: 'Direct Variation', formula: 'y = kx', description: 'Proportional relationship' },
        { name: 'Inverse Variation', formula: 'y = k/x', description: 'Inversely proportional' },
      ]
    },
    {
      id: 'mensuration_gen',
      title: 'Mensuration',
      icon: Box,
      formulas: [
        { name: 'Area of Trapezium', formula: 'A = ½(a+b)h', description: 'a, b are parallel sides' },
        { name: 'Surface Area of Cylinder', formula: 'A = 2πrh + 2πr²', description: 'Total surface area' },
        { name: 'Volume of Cone', formula: 'V = ⅓πr²h', description: 'One-third of cylinder volume' },
      ]
    }
  ],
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
      title: 'Algebra & Functions',
      icon: Variable,
      formulas: [
        { name: 'Quadratic Formula', formula: 'x = (-b ± √(b²-4ac)) / 2a', description: 'Roots of ax²+bx+c=0' },
        { name: 'Logarithm Change of Base', formula: 'log_b(x) = log_k(x) / log_k(b)', description: 'Change base to k' },
        { name: 'Binomial Theorem', formula: '(a+b)ⁿ = Σ C(n,k) aⁿ⁻ᵏ bᵏ', description: 'Expansion of binomial' },
        { name: 'Index Law (Mult)', formula: 'aᵐ * aⁿ = aᵐ⁺ⁿ', description: 'Add powers' },
      ]
    },
    {
      id: 'geometry_adv',
      title: 'Coordinate Geometry',
      icon: Ruler,
      formulas: [
        { name: 'Distance Formula', formula: 'd = √((x₂-x₁)² + (y₂-y₁)²)', description: 'Distance between points' },
        { name: 'Circle Equation', formula: '(x-h)² + (y-k)² = r²', description: 'Center (h,k), radius r' },
        { name: 'Slope (m)', formula: 'm = (y₂-y₁) / (x₂-x₁)', description: 'Gradient of a line' },
        { name: 'Parabola', formula: 'y = a(x-h)² + k', description: 'Vertex form' },
      ]
    },
    {
      id: 'linear_algebra',
      title: 'Linear Algebra',
      icon: Grid,
      formulas: [
        { name: 'Determinant (2x2)', formula: 'det(A) = ad - bc', description: 'For matrix [[a,b],[c,d]]' },
        { name: 'Matrix Inverse', formula: 'A⁻¹ = 1/det(A) * adj(A)', description: 'Inverse of a matrix' },
        { name: 'Linear Transform', formula: 'T(v) = Av', description: 'Matrix transformation' },
      ]
    },
    {
      id: 'stats',
      title: 'Stats & Probability',
      icon: Hash,
      formulas: [
        { name: 'Mean', formula: 'μ = (Σxᵢ) / n', description: 'Average value' },
        { name: 'Standard Deviation', formula: 'σ = √[Σ(xᵢ-μ)² / n]', description: 'Measure of variation' },
        { name: 'Permutations', formula: 'P(n,r) = n! / (n-r)!', description: 'Order matters' },
        { name: 'Combinations', formula: 'C(n,r) = n! / (r!(n-r)!)', description: 'Order doesn\'t matter' },
      ]
    },
    {
      id: 'logic',
      title: 'Logic',
      icon: Brain,
      formulas: [
        { name: 'Conjunction', formula: 'P ∧ Q', description: 'True if both are true' },
        { name: 'Disjunction', formula: 'P ∨ Q', description: 'True if at least one is true' },
        { name: 'Negation', formula: '¬P', description: 'Opposite truth value' },
        { name: 'De Morgan\'s', formula: '¬(P ∧ Q) ≡ ¬P ∨ ¬Q', description: 'Negation of conjunction' },
      ]
    },
    {
      id: 'financial',
      title: 'Financial Math',
      icon: DollarSign,
      formulas: [
        { name: 'Compound Interest', formula: 'A = P(1 + r/n)^(nt)', description: 'Interest on principal and interest' },
        { name: 'Simple Interest', formula: 'I = Prt', description: 'Interest on principal only' },
        { name: 'Binary Call Payoff', formula: 'Payoff = Fixed if S > K else 0', description: 'S=Spot, K=Strike' },
        { name: 'Risk/Reward Ratio', formula: 'RR = (Entry - Stop) / (Target - Entry)', description: 'Trading risk assessment' },
      ]
    }
  ]
};

interface Props {
  type: 'geometry' | 'advanced' | 'general';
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
