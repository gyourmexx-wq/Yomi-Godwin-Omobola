import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Loader2, LogIn, UserPlus } from 'lucide-react';
import { 
  signInWithGoogle, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile,
  auth
} from '../firebase';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export default function AuthModal({ isOpen, onClose, isDark }: Props) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
      }
      onClose();
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      console.error('Google Auth error:', err);
      setError(err.message || 'An error occurred during Google sign in.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              "relative w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl overflow-hidden",
              isDark ? "bg-[#111] border border-white/10" : "bg-white border border-black/5"
            )}
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors opacity-40 hover:opacity-100"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-serif italic mb-2">
                {isLogin ? 'Welcome Back' : 'Join Mathematique'}
              </h2>
              <p className="text-sm opacity-50">
                {isLogin ? 'Sign in to access your history and settings' : 'Create an account to save your progress'}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={cn(
                      "w-full pl-12 pr-4 py-3 rounded-2xl border-2 bg-transparent focus:outline-none transition-all text-sm",
                      isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                    )}
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(
                    "w-full pl-12 pr-4 py-3 rounded-2xl border-2 bg-transparent focus:outline-none transition-all text-sm",
                    isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                  )}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                <input
                  type="password"
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(
                    "w-full pl-12 pr-4 py-3 rounded-2xl border-2 bg-transparent focus:outline-none transition-all text-sm",
                    isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                  )}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                    {isLogin ? 'Sign In' : 'Create Account'}
                  </>
                )}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="flex-1 h-px bg-black/5 dark:bg-white/10" />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">Or continue with</span>
              <div className="flex-1 h-px bg-black/5 dark:bg-white/10" />
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className={cn(
                "w-full py-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-center gap-3",
                isDark ? "border-white/10 hover:bg-white/5" : "border-black/5 hover:bg-black/5"
              )}
            >
              <img src="https://www.google.com/favicon.ico" alt="" className="w-5 h-5" />
              Google Account
            </button>

            <p className="mt-8 text-center text-sm">
              <span className="opacity-50">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </span>{' '}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="font-bold text-indigo-500 hover:underline"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
