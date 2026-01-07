import { Navigation } from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { EpisodeCard } from "@/components/EpisodeCard";
import { useEpisodes, useCategories } from "@/hooks/use-episodes";
import { Loader2, Filter } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function Episodes() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get("q") || undefined;
  const category = searchParams.get("category") || undefined;

  const { data: episodes, isLoading } = useEpisodes({ q, category });
  const { data: categories } = useCategories();

  return (
    <div className="flex min-h-screen bg-secondary/20 font-sans">
      <Navigation />
      
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
          
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold mb-6">Browse Episodes</h1>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <SearchBar initialValue={q} placeholder="Search specifically..." />
              </div>
              
              {/* Category Filter Pills - Desktop: Horizontal scroll if many, Mobile: Horizontal scroll */}
              <div className="flex-1 flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                <Filter className="w-5 h-5 text-muted-foreground mr-2 flex-shrink-0" />
                <a href="/episodes">
                  <span className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer",
                    !category 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background text-muted-foreground border-border hover:border-primary/50"
                  )}>
                    All
                  </span>
                </a>
                {categories?.map((cat) => (
                  <a key={cat.id} href={`/episodes?category=${cat.slug}`}>
                    <span className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer",
                      category === cat.slug
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-muted-foreground border-border hover:border-primary/50"
                    )}>
                      {cat.name}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-[320px] bg-muted/50 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : episodes?.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <Filter className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground">No episodes found</h3>
              <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {episodes?.map((episode) => (
                <EpisodeCard key={episode.id} episode={episode} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
