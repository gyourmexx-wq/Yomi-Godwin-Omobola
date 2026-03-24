import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageCircle, 
  X, 
  Send, 
  Loader2, 
  Sparkles, 
  User, 
  Bot,
  Minimize2,
  Maximize2,
  Trash2
} from 'lucide-react';
import { mathChatStream } from '../services/gemini';
import ReactMarkdown from 'react-markdown';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, limit, deleteDoc, getDocs } from 'firebase/firestore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

interface Props {
  isDark: boolean;
}

export default function MathChatbot({ isDark }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: "Hi! I'm **MathBuddy**. I can help you understand math concepts, solve problems, or explain topics from the tutorials. What's on your mind today?",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history from Firestore
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMessages: Message[] = snapshot.docs.map(doc => ({
        role: doc.data().role,
        content: doc.data().content,
        timestamp: new Date(doc.data().timestamp)
      }));

      if (loadedMessages.length > 0) {
        setMessages([
          {
            role: 'model',
            content: "Welcome back! I've loaded our previous conversation. How can I help you further?",
            timestamp: new Date()
          },
          ...loadedMessages
        ]);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    return unsubscribe;
  }, [auth.currentUser]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Save user message to Firestore
      if (auth.currentUser) {
        const path = 'chats';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            role: 'user',
            content: input,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }

      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      // Create a placeholder for the bot response
      const botMessageId = Date.now();
      const botMessage: Message = {
        role: 'model',
        content: '',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);

      let fullResponse = "";
      await mathChatStream(input, history, (chunk) => {
        fullResponse += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'model') {
            lastMessage.content = fullResponse;
          }
          return newMessages;
        });
      });

      // Save bot response to Firestore
      if (auth.currentUser && fullResponse) {
        const path = 'chats';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            role: 'model',
            content: fullResponse,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!auth.currentUser) {
      setMessages([{
        role: 'model',
        content: "Chat history cleared locally.",
        timestamp: new Date()
      }]);
      return;
    }

    try {
      const path = 'chats';
      const q = query(collection(db, path), where('userId', '==', auth.currentUser.uid));
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      setMessages([{
        role: 'model',
        content: "I've cleared our chat history. Let's start fresh!",
        timestamp: new Date()
      }]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'chats');
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(true)}
          className={cn(
            "fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center z-50 transition-all",
            isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
          )}
        >
          <MessageCircle size={28} />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-black" />
        </motion.button>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9, transformOrigin: 'bottom right' }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '64px' : '600px',
              width: '400px'
            }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className={cn(
              "fixed bottom-8 right-8 rounded-[2rem] shadow-2xl z-50 overflow-hidden border flex flex-col transition-all duration-300",
              isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5"
            )}
          >
            {/* Header */}
            <div className={cn(
              "p-4 border-b flex items-center justify-between shrink-0",
              isDark ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5"
            )}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-serif italic font-bold">MathBuddy</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Always Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={clearHistory}
                  title="Clear history"
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors opacity-40 hover:opacity-100"
                >
                  <Trash2 size={18} />
                </button>
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors opacity-40 hover:opacity-100"
                >
                  {isMinimized ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors opacity-40 hover:opacity-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                  {messages.map((m, i) => (
                    <motion.div
                      initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={i}
                      className={cn(
                        "flex gap-3",
                        m.role === 'user' ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1",
                        m.role === 'user' 
                          ? (isDark ? "bg-white/10 text-white" : "bg-black/5 text-black")
                          : "bg-indigo-600 text-white"
                      )}>
                        {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                      </div>
                      <div className={cn(
                        "p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed",
                        m.role === 'user'
                          ? (isDark ? "bg-white/5 text-white rounded-tr-none" : "bg-black/5 text-black rounded-tr-none")
                          : (isDark ? "bg-indigo-600/10 text-white rounded-tl-none border border-indigo-500/20" : "bg-indigo-50 text-black rounded-tl-none border border-indigo-100")
                      )}>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown>{m.content}</ReactMarkdown>
                        </div>
                        <div className="mt-2 text-[10px] font-bold opacity-30 uppercase tracking-widest">
                          {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
                        <Bot size={16} />
                      </div>
                      <div className={cn(
                        "p-4 rounded-2xl rounded-tl-none border flex items-center gap-2",
                        isDark ? "bg-indigo-600/10 border-indigo-500/20" : "bg-indigo-50 border-indigo-100"
                      )}>
                        <Loader2 className="animate-spin text-indigo-500" size={16} />
                        <span className="text-xs font-medium opacity-60">Thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className={cn(
                  "p-4 border-t",
                  isDark ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5"
                )}>
                  <div className="relative">
                    <input 
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Ask MathBuddy anything..."
                      className={cn(
                        "w-full pl-4 pr-12 py-3 rounded-xl border-2 bg-transparent focus:outline-none transition-all text-sm",
                        isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
                      )}
                    />
                    <button 
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      className={cn(
                        "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all",
                        !input.trim() || isLoading
                          ? "opacity-20 cursor-not-allowed"
                          : "text-indigo-500 hover:bg-indigo-500/10"
                      )}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  <p className="mt-2 text-[10px] text-center opacity-30 font-bold uppercase tracking-widest">
                    Powered by Gemini 3 Flash
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
