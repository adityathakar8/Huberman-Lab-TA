import { Navigation } from "@/components/Navigation";
import { useChat } from "@/hooks/use-episodes";
import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Loader2, Sparkles, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: any[];
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm your AI research assistant trained on the Huberman Lab protocols. Ask me anything about sleep, nutrition, focus, or neuroplasticity." }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);

    chatMutation.mutate(userMessage, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: data.response,
          sources: data.sources
        }]);
      },
      onError: () => {
        setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
      }
    });
  };

  return (
    <div className="flex h-screen bg-background font-sans overflow-hidden">
      <Navigation />
      
      <main className="flex-1 flex flex-col h-full relative">
        {/* Header */}
        <header className="px-6 py-4 border-b border-border bg-background/50 backdrop-blur z-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-display font-bold flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-primary" />
              AI Teaching Assistant
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Powered by GPT-4o & Huberman Lab Knowledge Base</p>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-3xl mx-auto",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1 shadow-md">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
              )}
              
              <div className={cn(
                "rounded-2xl px-5 py-3.5 max-w-[85%] sm:max-w-[75%] shadow-sm",
                msg.role === "user" 
                  ? "bg-primary text-primary-foreground rounded-tr-sm" 
                  : "bg-white border border-border rounded-tl-sm text-foreground"
              )}>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-black/10">
                    <p className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center text-muted-foreground/80">
                      <BookOpen className="w-3 h-3 mr-1" />
                      Sources
                    </p>
                    <div className="space-y-2">
                      {msg.sources.map((source: any) => (
                        <a 
                          key={source.id} 
                          href={`/episodes/${source.id}`}
                          className="block text-xs p-2 rounded bg-black/5 hover:bg-black/10 transition-colors truncate"
                        >
                          {source.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 mt-1 border border-border">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
            </motion.div>
          ))}
          
          {chatMutation.isPending && (
            <div className="flex gap-4 max-w-3xl mx-auto">
               <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="bg-secondary rounded-2xl px-5 py-4 rounded-tl-sm flex items-center space-x-2">
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 sm:p-6 bg-background border-t border-border">
          <div className="max-w-3xl mx-auto relative">
            <form onSubmit={handleSubmit} className="relative">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about dopamine, morning routines, or supplements..."
                className="w-full pl-5 pr-14 py-4 rounded-xl border border-border bg-secondary/30 focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all shadow-sm"
                disabled={chatMutation.isPending}
              />
              <button 
                type="submit"
                disabled={!input.trim() || chatMutation.isPending}
                className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                {chatMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
            <p className="text-center text-[10px] text-muted-foreground mt-3">
              AI may hallucinate. Always verify medical information with a professional.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
