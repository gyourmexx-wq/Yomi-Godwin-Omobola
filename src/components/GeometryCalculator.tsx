import { useState } from 'react';
import { motion } from 'motion/react';
import { Square, Circle, Triangle, Box, Cylinder, Globe } from 'lucide-react';
import FormulaSheet from './FormulaSheet';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

type Shape = 'square' | 'circle' | 'triangle' | 'cube' | 'cylinder' | 'sphere';

export default function GeometryCalculator({ isDark }: Props) {
  const [selectedShape, setSelectedShape] = useState<Shape>('square');
  const [inputs, setInputs] = useState<Record<string, string>>({ side: '' });
  const [result, setResult] = useState<{ area?: number, perimeter?: number, volume?: number, surfaceArea?: number } | null>(null);

  const shapes = [
    { id: 'square', label: 'Square', icon: Square, fields: ['side'] },
    { id: 'circle', label: 'Circle', icon: Circle, fields: ['radius'] },
    { id: 'triangle', label: 'Triangle', icon: Triangle, fields: ['base', 'height', 'sideA', 'sideB', 'sideC'] },
    { id: 'cube', label: 'Cube', icon: Box, fields: ['side'] },
    { id: 'cylinder', label: 'Cylinder', icon: Cylinder, fields: ['radius', 'height'] },
    { id: 'sphere', label: 'Sphere', icon: Globe, fields: ['radius'] },
  ];

  const calculate = () => {
    const vals = Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, parseFloat(v)]));
    
    switch (selectedShape) {
      case 'square':
        setResult({ area: vals.side ** 2, perimeter: 4 * vals.side });
        break;
      case 'circle':
        setResult({ area: Math.PI * vals.radius ** 2, perimeter: 2 * Math.PI * vals.radius });
        break;
      case 'triangle':
        setResult({ area: 0.5 * vals.base * vals.height, perimeter: vals.sideA + vals.sideB + vals.sideC });
        break;
      case 'cube':
        setResult({ volume: vals.side ** 3, surfaceArea: 6 * vals.side ** 2 });
        break;
      case 'cylinder':
        setResult({ volume: Math.PI * vals.radius ** 2 * vals.height, surfaceArea: 2 * Math.PI * vals.radius * (vals.radius + vals.height) });
        break;
      case 'sphere':
        setResult({ volume: (4/3) * Math.PI * vals.radius ** 3, surfaceArea: 4 * Math.PI * vals.radius ** 2 });
        break;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-serif italic">Geometry Calculator</h2>
        <p className="opacity-60">Calculate area, perimeter, volume, and surface area for various shapes.</p>
      </div>

      <FormulaSheet type="geometry" isDark={isDark} />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {shapes.map((shape) => (
          <button
            key={shape.id}
            onClick={() => {
              setSelectedShape(shape.id as Shape);
              setInputs(Object.fromEntries(shape.fields.map(f => [f, ''])));
              setResult(null);
            }}
            className={cn(
              "p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all",
              selectedShape === shape.id
                ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                : (isDark ? "bg-[#111] border-white/10 hover:border-white/30" : "bg-white border-black/5 hover:border-black/20")
            )}
          >
            <shape.icon size={24} />
            <span className="text-xs font-medium uppercase tracking-wider">{shape.label}</span>
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className={cn(
          "p-8 rounded-3xl border shadow-xl space-y-6",
          isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
        )}>
          <div className="space-y-4">
            {shapes.find(s => s.id === selectedShape)?.fields.map(field => (
              <div key={field} className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-widest opacity-50">{field}</label>
                <input
                  type="number"
                  value={inputs[field] || ''}
                  onChange={(e) => setInputs(prev => ({ ...prev, [field]: e.target.value }))}
                  className={cn(
                    "w-full p-3 rounded-xl bg-transparent border focus:outline-none transition-all",
                    isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                  )}
                />
              </div>
            ))}
          </div>
          <button
            onClick={calculate}
            className="w-full py-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
          >
            Calculate
          </button>
        </div>

        <div className={cn(
          "p-8 rounded-3xl border shadow-xl flex flex-col justify-center",
          isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
        )}>
          {result ? (
            <div className="space-y-6">
              {Object.entries(result).map(([key, value]) => (
                <div key={key} className="flex justify-between items-end border-b border-dashed dark:border-white/10 border-black/10 pb-2">
                  <span className="text-sm font-medium uppercase tracking-widest opacity-50">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <span className="text-2xl font-light tracking-tight">
                    {value?.toFixed(4).replace(/\.?0+$/, '')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center opacity-30 italic">
              Enter dimensions to see results
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
