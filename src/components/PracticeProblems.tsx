import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  Sparkles, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ArrowRight,
  Trophy
} from 'lucide-react';
import { generatePracticeProblem } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TOPICS = [
  'Arithmetic',
  'Algebra',
  'Trigonometry',
  'Geometry',
  'Statistics',
  'Calculus',
  'Linear Algebra',
  'Logic',
  'Financial Math',
  'Sets',
  'Indices',
  'Logarithms',
  'Surds',
  'Numbers & Numerations',
  'Mensuration',
  'Statistics & Probability',
  'Logical Reasoning',
  'Positive & Negative Integers',
  'Ratio, Proportion & Rates',
  'Percentages',
  'Variations',
  'Algebraic Processes',
  'Plane Geometry',
  'Coordinate Geometry (Lines)',
  'Coordinate Geometry (Circles)',
  'Parabola',
  'Linear Transformation',
  'Vectors & Transformations',
  'Combinatorial Probability',
  'Correlation & Regression',
  'Differentiation & Applications',
  'Vectors'
];

interface Props {
  isDark: boolean;
}

export default function PracticeProblems({ isDark }: Props) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [currentProblem, setCurrentProblem] = useState<any>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (topic: string) => {
    setIsGenerating(true);
    setSelectedTopic(topic);
    setFeedback(null);
    setShowSolution(false);
    setUserAnswer('');
    setError(null);
    
    try {
      console.log(`Generating practice problem for topic: ${topic}, difficulty: ${difficulty}`);
      const problem = await generatePracticeProblem(topic, difficulty);
      if (problem) {
        console.log("Problem generated successfully:", problem);
        setCurrentProblem(problem);
      } else {
        console.error("Failed to generate a problem: generatePracticeProblem returned null");
        setError("Failed to generate a problem. Please check your connection or API key.");
      }
    } catch (err) {
      console.error("Generation error in PracticeProblems component:", err);
      setError("An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCheck = () => {
    if (!userAnswer.trim() || !currentProblem) return;
    
    const isCorrect = userAnswer.trim().toLowerCase() === currentProblem.answer.toString().toLowerCase();
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-indigo-500">
          <Dumbbell size={24} />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Practice Mode</span>
        </div>
        <h2 className="text-4xl font-serif italic">Challenge Yourself</h2>
        <p className="opacity-60 max-w-lg">
          Select a topic and difficulty to generate custom practice problems. Test your skills and learn from detailed solutions.
        </p>
      </div>

      {!selectedTopic ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              onClick={() => handleGenerate(topic)}
              className={cn(
                "p-6 rounded-3xl border text-left transition-all hover:scale-[1.02] active:scale-[0.98] group",
                isDark ? "bg-[#111] border-white/10 hover:border-white/20" : "bg-white border-black/5 hover:border-black/10 shadow-lg shadow-black/5"
              )}
            >
              <h3 className="text-xl font-serif italic mb-4">{topic}</h3>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-500">
                Start Practice <ChevronRight size={14} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setSelectedTopic(null)}
              className="flex items-center gap-2 text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
            >
              <ArrowRight className="rotate-180" size={16} /> Change Topic
            </button>
            <div className="flex items-center gap-4">
              <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-xl border border-black/5 dark:border-white/10">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                      difficulty === d 
                        ? (isDark ? "bg-white text-black" : "bg-black text-white")
                        : "opacity-40 hover:opacity-100"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                <Trophy size={16} />
                <span className="text-sm font-bold">{score}</span>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-64 flex flex-col items-center justify-center gap-4"
              >
                <Loader2 className="animate-spin text-indigo-500" size={40} />
                <p className="text-sm font-medium opacity-60 animate-pulse">Generating your next challenge...</p>
              </motion.div>
            ) : error ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-64 flex flex-col items-center justify-center gap-4 text-center"
              >
                <XCircle className="text-rose-500" size={40} />
                <p className="text-rose-500 font-medium">{error}</p>
                <button
                  onClick={() => handleGenerate(selectedTopic!)}
                  className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors"
                >
                  Try Again
                </button>
              </motion.div>
            ) : currentProblem ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className={cn(
                  "p-10 rounded-[2.5rem] border shadow-2xl relative overflow-hidden",
                  isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
                )}>
                  <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                  <div className="space-y-8">
                    <div className="prose prose-indigo dark:prose-invert max-w-none text-2xl font-serif">
                      <ReactMarkdown>{currentProblem.problem}</ReactMarkdown>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                      <input 
                        type="text"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="Your answer..."
                        className={cn(
                          "flex-1 px-6 py-4 rounded-2xl border-2 bg-transparent focus:outline-none transition-all text-xl",
                          isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                        )}
                        onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                      />
                      <button
                        onClick={handleCheck}
                        disabled={!userAnswer.trim() || feedback === 'correct'}
                        className={cn(
                          "px-8 py-4 rounded-2xl font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                          !userAnswer.trim() || feedback === 'correct'
                            ? "bg-gray-500/20 text-gray-500 cursor-not-allowed"
                            : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                        )}
                      >
                        Check Answer
                      </button>
                    </div>

                    <AnimatePresence>
                      {feedback && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className={cn(
                            "flex items-center gap-3 p-4 rounded-2xl border",
                            feedback === 'correct' 
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                              : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                          )}
                        >
                          {feedback === 'correct' ? (
                            <>
                              <CheckCircle2 size={20} />
                              <span className="font-medium">Perfect! That's correct.</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={20} />
                              <span className="font-medium">Not quite. Try again or view the solution.</span>
                            </>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => handleGenerate(selectedTopic!)}
                    className={cn(
                      "flex-1 p-4 rounded-2xl border font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 group",
                      isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
                    )}
                  >
                    Next Problem <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => setShowSolution(!showSolution)}
                    className={cn(
                      "flex-1 p-4 rounded-2xl border font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                      isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
                    )}
                  >
                    {showSolution ? 'Hide Solution' : 'Show Solution'}
                  </button>
                </div>

                <AnimatePresence>
                  {showSolution && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "p-8 rounded-[2rem] border shadow-xl",
                        isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
                      )}
                    >
                      <div className="flex items-center gap-2 text-indigo-500 mb-4">
                        <Sparkles size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">Simplified Solution</span>
                      </div>
                      <div className="prose prose-indigo dark:prose-invert max-w-none">
                        <p className="text-lg font-medium mb-4">Correct Answer: <span className="text-indigo-500">{currentProblem.answer}</span></p>
                        <ReactMarkdown>{currentProblem.explanation}</ReactMarkdown>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
