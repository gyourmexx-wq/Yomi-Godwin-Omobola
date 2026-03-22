import { useState } from 'react';
import { motion } from 'motion/react';
import math from '../lib/math';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ArrowLeftRight } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

const CATEGORIES = {
  Length: ['meter', 'centimeter', 'millimeter', 'kilometer', 'inch', 'foot', 'yard', 'mile'],
  Mass: ['gram', 'kilogram', 'milligram', 'ounce', 'pound', 'ton'],
  Volume: ['liter', 'milliliter', 'gallon', 'quart', 'pint', 'cup'],
  Temperature: ['celsius', 'fahrenheit', 'kelvin'],
  Time: ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'],
  Energy: ['joule', 'calorie', 'kilocalorie', 'watt hour', 'electronvolt'],
};

export default function UnitConverter({ isDark }: Props) {
  const [category, setCategory] = useState<keyof typeof CATEGORIES>('Length');
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState(CATEGORIES['Length'][0]);
  const [toUnit, setToUnit] = useState(CATEGORIES['Length'][1]);
  const [result, setResult] = useState<string>('');

  const convert = () => {
    try {
      const converted = math.unit(parseFloat(value), fromUnit).toNumber(toUnit);
      setResult(converted.toFixed(6).replace(/\.?0+$/, ''));
    } catch (error) {
      setResult('Error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-serif italic">Unit Converter</h2>
        <p className="opacity-60">Convert between different measurement units across various categories.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.keys(CATEGORIES).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat as keyof typeof CATEGORIES);
              setFromUnit(CATEGORIES[cat as keyof typeof CATEGORIES][0]);
              setToUnit(CATEGORIES[cat as keyof typeof CATEGORIES][1]);
              setResult('');
            }}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium uppercase tracking-widest border transition-all",
              category === cat
                ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black")
                : (isDark ? "border-white/10 text-white/50 hover:border-white/30" : "border-black/5 text-black/50 hover:border-black/20")
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={cn(
        "p-8 rounded-3xl border shadow-xl grid md:grid-cols-[1fr,auto,1fr] items-center gap-8",
        isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
      )}>
        <div className="space-y-4">
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className={cn(
              "w-full p-4 rounded-2xl bg-transparent border-2 text-2xl font-light focus:outline-none transition-all",
              isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
            )}
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className={cn(
              "w-full p-3 rounded-xl bg-transparent border focus:outline-none transition-all",
              isDark ? "border-white/10 bg-[#111]" : "border-black/5 bg-white"
            )}
          >
            {CATEGORIES[category].map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        <div className="flex justify-center">
          <button 
            onClick={() => {
              const temp = fromUnit;
              setFromUnit(toUnit);
              setToUnit(temp);
            }}
            className="p-4 rounded-full bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600/20 transition-all"
          >
            <ArrowLeftRight size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div className={cn(
            "w-full p-4 rounded-2xl bg-black/5 dark:bg-white/5 border-2 border-transparent text-2xl font-light h-[68px] flex items-center",
            isDark ? "text-white" : "text-gray-900"
          )}>
            {result || '---'}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className={cn(
              "w-full p-3 rounded-xl bg-transparent border focus:outline-none transition-all",
              isDark ? "border-white/10 bg-[#111]" : "border-black/5 bg-white"
            )}
          >
            {CATEGORIES[category].map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      <button
        onClick={convert}
        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
      >
        Convert
      </button>
    </div>
  );
}
