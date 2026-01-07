import { Search, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  className?: string;
  centered?: boolean;
}

export function SearchBar({ initialValue = "", placeholder = "Search episodes, topics...", centered = false }: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setLocation(`/episodes?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className={`relative w-full transition-all duration-500 ease-out ${centered ? 'max-w-2xl mx-auto' : 'max-w-md'}`}
    >
      <div 
        className={`
          relative flex items-center w-full overflow-hidden
          bg-background rounded-2xl border-2 
          transition-all duration-300
          ${isFocused 
            ? 'border-primary shadow-lg shadow-primary/5 ring-4 ring-primary/5' 
            : 'border-border shadow-sm hover:border-primary/50'
          }
        `}
      >
        <div className="pl-5 text-muted-foreground">
          <Search className={`w-5 h-5 transition-colors ${isFocused ? 'text-primary' : ''}`} />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="w-full py-4 px-4 bg-transparent outline-none text-foreground placeholder:text-muted-foreground/70"
        />
        
        <div className="pr-2">
          <button
            type="submit"
            disabled={!query.trim()}
            className={`
              p-2 rounded-xl font-medium text-sm transition-all duration-200
              ${query.trim() 
                ? 'bg-primary text-primary-foreground hover:opacity-90 active:scale-95' 
                : 'bg-secondary text-muted-foreground cursor-default opacity-50'
              }
            `}
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
