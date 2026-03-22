import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import math from '../lib/math';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LineChart, RefreshCw } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isDark: boolean;
}

export default function GraphPlotter({ isDark }: Props) {
  const [equation, setEquation] = useState('x^2');
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const plot = () => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const xDomain = [-10, 10];
    const yDomain = [-10, 10];

    const xScale = d3.scaleLinear().domain(xDomain).range([margin.left, width - margin.right]);
    const yScale = d3.scaleLinear().domain(yDomain).range([height - margin.bottom, margin.top]);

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

    // Data
    const data: [number, number][] = [];
    const step = 0.1;
    try {
      const compiled = math.compile(equation);
      for (let x = xDomain[0]; x <= xDomain[1]; x += step) {
        const y = compiled.evaluate({ x });
        if (typeof y === 'number' && isFinite(y)) {
          data.push([x, y]);
        }
      }

      const line = d3.line<[number, number]>()
        .x(d => xScale(d[0]))
        .y(d => yScale(d[1]))
        .curve(d3.curveMonotoneX);

      svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#6366f1")
        .attr("stroke-width", 2.5)
        .attr("d", line);

    } catch (error) {
      console.error('Plotting error:', error);
    }
  };

  useEffect(() => {
    plot();
    window.addEventListener('resize', plot);
    return () => window.removeEventListener('resize', plot);
  }, [equation, isDark]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-serif italic">Graph Plotter</h2>
          <p className="opacity-60">Visualize functions by entering their equations.</p>
        </div>
        <div className="flex gap-2">
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all",
            isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
          )}>
            <span className="text-sm font-medium opacity-50">f(x) =</span>
            <input
              value={equation}
              onChange={(e) => setEquation(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-lg font-medium w-48"
              placeholder="x^2"
            />
          </div>
          <button 
            onClick={plot}
            className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-all"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div 
        ref={containerRef}
        className={cn(
          "w-full rounded-3xl border shadow-2xl overflow-hidden relative",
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
        
        <div className="absolute top-4 right-4 flex flex-col gap-1 text-[10px] font-mono opacity-30 uppercase tracking-tighter">
          <span>Viewport: [-10, 10]</span>
          <span>Step: 0.1</span>
        </div>
      </div>
    </div>
  );
}
