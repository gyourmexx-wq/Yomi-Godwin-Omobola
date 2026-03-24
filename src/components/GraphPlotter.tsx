import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import math from '../lib/math';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Plus, Trash2, Eye, EyeOff, RefreshCw } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

interface Equation {
  id: string;
  value: string;
  color: string;
  visible: boolean;
}

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

export default function GraphPlotter({ isDark }: Props) {
  const [equations, setEquations] = useState<Equation[]>([
    { id: '1', value: 'x^2', color: COLORS[0], visible: true }
  ]);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const addEquation = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setEquations([...equations, { 
      id: newId, 
      value: '', 
      color: COLORS[equations.length % COLORS.length], 
      visible: true 
    }]);
  };

  const removeEquation = (id: string) => {
    if (equations.length > 1) {
      setEquations(equations.filter(eq => eq.id !== id));
    }
  };

  const updateEquation = (id: string, value: string) => {
    setEquations(equations.map(eq => eq.id === id ? { ...eq, value } : eq));
  };

  const toggleVisibility = (id: string) => {
    setEquations(equations.map(eq => eq.id === id ? { ...eq, visible: !eq.visible } : eq));
  };

  const plot = () => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 500;
    const margin = { top: 40, right: 120, bottom: 40, left: 60 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const xDomain = [-10, 10];
    let yMin = -10;
    let yMax = 10;

    const allData: { id: string, color: string, data: [number, number][] }[] = [];
    const step = 0.1;

    equations.filter(eq => eq.visible && eq.value.trim()).forEach(eq => {
      const data: [number, number][] = [];
      try {
        const compiled = math.compile(eq.value);
        for (let x = xDomain[0]; x <= xDomain[1]; x += step) {
          const y = compiled.evaluate({ x });
          if (typeof y === 'number' && isFinite(y)) {
            data.push([x, y]);
          }
        }
        if (data.length > 0) {
          allData.push({ id: eq.id, color: eq.color, data });
        }
      } catch (error) {
        console.error(`Plotting error for ${eq.value}:`, error);
      }
    });

    // Dynamic Y Domain
    if (allData.length > 0) {
      const flatY = allData.flatMap(d => d.data.map(p => p[1]));
      const min = d3.min(flatY) || -10;
      const max = d3.max(flatY) || 10;
      
      // Add some padding and ensure we see at least a small range
      const padding = (max - min) * 0.1 || 1;
      yMin = min - padding;
      yMax = max + padding;

      // Ensure 0 is included if it's close or if we want standard view
      if (yMin > 0) yMin = 0;
      if (yMax < 0) yMax = 0;
    }

    const xScale = d3.scaleLinear().domain(xDomain).range([margin.left, width - margin.right]);
    const yScale = d3.scaleLinear().domain([yMin, yMax]).range([height - margin.bottom, margin.top]);

    // Axes
    svg.append("g")
      .attr("transform", `translate(0,${yScale(0)})`)
      .call(d3.axisBottom(xScale).ticks(10).tickSizeOuter(0))
      .attr("opacity", 0.3);

    svg.append("g")
      .attr("transform", `translate(${xScale(0)},0)`)
      .call(d3.axisLeft(yScale).ticks(10).tickSizeOuter(0))
      .attr("opacity", 0.3);

    // Grid
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(10).tickSize(-height + margin.top + margin.bottom).tickFormat(() => ""))
      .attr("opacity", 0.05);

    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yScale).ticks(10).tickSize(-width + margin.left + margin.right).tickFormat(() => ""))
      .attr("opacity", 0.05);

    // Plot Lines
    const line = d3.line<[number, number]>()
      .x(d => xScale(d[0]))
      .y(d => yScale(d[1]))
      .curve(d3.curveMonotoneX);

    allData.forEach(d => {
      svg.append("path")
        .datum(d.data)
        .attr("fill", "none")
        .attr("stroke", d.color)
        .attr("stroke-width", 2.5)
        .attr("d", line)
        .attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round");
    });

    // Legend in SVG
    const legend = svg.append("g")
      .attr("transform", `translate(${width - margin.right + 20}, ${margin.top})`);

    allData.forEach((d, i) => {
      const eq = equations.find(e => e.id === d.id);
      if (!eq) return;

      const g = legend.append("g")
        .attr("transform", `translate(0, ${i * 25})`);

      g.append("rect")
        .attr("width", 12)
        .attr("height", 12)
        .attr("rx", 3)
        .attr("fill", d.color);

      g.append("text")
        .attr("x", 20)
        .attr("y", 10)
        .text(`f(x) = ${eq.value}`)
        .attr("font-size", "11px")
        .attr("fill", isDark ? "white" : "black")
        .attr("opacity", 0.7);
    });
  };

  useEffect(() => {
    plot();
    window.addEventListener('resize', plot);
    return () => window.removeEventListener('resize', plot);
  }, [equations, isDark]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
        <div className="space-y-2 flex-1">
          <h2 className="text-3xl font-serif italic">Graph Plotter</h2>
          <p className="opacity-60">Visualize multiple functions simultaneously. Enter equations using 'x' as the variable.</p>
          
          <div className="grid gap-3 mt-6">
            {equations.map((eq) => (
              <div key={eq.id} className="flex items-center gap-2">
                <div className={cn(
                  "flex-1 flex items-center gap-3 px-4 py-2 rounded-xl border transition-all",
                  isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
                )}>
                  <div 
                    className="w-3 h-3 rounded-full shrink-0" 
                    style={{ backgroundColor: eq.color }}
                  />
                  <span className="text-sm font-medium opacity-50 shrink-0">f(x) =</span>
                  <input
                    value={eq.value}
                    onChange={(e) => updateEquation(eq.id, e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-lg font-medium w-full"
                    placeholder="e.g., sin(x)"
                  />
                  <button 
                    onClick={() => toggleVisibility(eq.id)}
                    className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      eq.visible ? "text-indigo-500" : "opacity-30"
                    )}
                  >
                    {eq.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
                <button 
                  onClick={() => removeEquation(eq.id)}
                  className="p-3 rounded-xl hover:bg-red-500/10 text-red-500 transition-all"
                  disabled={equations.length <= 1}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
            
            <div className="flex gap-2">
              <button 
                onClick={addEquation}
                className="flex-1 py-3 rounded-xl border-2 border-dashed border-black/10 dark:border-white/10 hover:border-indigo-500/50 hover:text-indigo-500 transition-all flex items-center justify-center gap-2 text-sm font-medium opacity-60 hover:opacity-100"
              >
                <Plus size={18} />
                Add Equation
              </button>
              <button 
                onClick={plot}
                className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>
        </div>

        <div 
          ref={containerRef}
          className={cn(
            "w-full lg:w-[600px] rounded-3xl border shadow-2xl overflow-hidden relative",
            isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
          )}
        >
          <svg 
            ref={svgRef} 
            width="100%" 
            height="500"
            className={cn(
              "transition-colors",
              isDark ? "text-white" : "text-black"
            )}
          />
          
          <div className="absolute bottom-4 right-4 flex flex-col gap-1 text-[10px] font-mono opacity-30 uppercase tracking-tighter text-right">
            <span>X-Range: [-10, 10]</span>
            <span>Auto-scaling Y-Axis</span>
          </div>
        </div>
      </div>
    </div>
  );
}
