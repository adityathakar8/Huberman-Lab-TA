import { Navigation } from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";
import { EpisodeCard } from "@/components/EpisodeCard";
import { useEpisodes, useSyncEpisodes } from "@/hooks/use-episodes";
import { Loader2, ArrowRight, RefreshCw, Zap } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: episodes, isLoading } = useEpisodes();
  const syncMutation = useSyncEpisodes();

  // Featured episodes (just take first 3 for now)
  const featuredEpisodes = episodes?.slice(0, 3) || [];
  const recentEpisodes = episodes?.slice(3, 9) || [];

  return (
    <div className="flex min-h-screen bg-secondary/20 font-sans">
      <Navigation />
      
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        {/* Hero Section */}
        <div className="relative bg-background border-b border-border/50 pt-12 pb-16 px-4 sm:px-6 lg:px-12 overflow-hidden">
          {/* Decorative background pattern */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-gradient-to-br from-secondary to-transparent rounded-full opacity-50 blur-3xl pointer-events-none" />
          
          <div className="relative max-w-5xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-6">
                <Zap className="w-3 h-3 mr-1.5 fill-primary" />
                AI-Powered Learning
              </div>
              
              <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground tracking-tight leading-tight">
                Unlock the knowledge of <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                  Huberman Lab
                </span>
              </h1>
              
              <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed mt-6">
                Search, explore, and distill scientific insights from hundreds of episodes using advanced AI.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="pt-4"
            >
              <SearchBar centered />
            </motion.div>
          </div>
        </div>

        {/* Content Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 space-y-16">
          
          {/* Featured */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold">Featured Episodes</h2>
              <div className="flex items-center gap-2">
                 <button 
                  onClick={() => syncMutation.mutate()}
                  disabled={syncMutation.isPending}
                  className="p-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                  title="Sync new episodes"
                >
                  <RefreshCw className={`w-5 h-5 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
              </div>
            ) : featuredEpisodes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {featuredEpisodes.map((episode, i) => (
                  <motion.div 
                    key={episode.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <EpisodeCard episode={episode} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
                <p className="text-muted-foreground">No episodes found. Try syncing.</p>
                <button 
                  onClick={() => syncMutation.mutate()}
                  className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
                >
                  Sync Now
                </button>
              </div>
            )}
          </section>

          {/* Recent */}
          {recentEpisodes.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold">Recent Uploads</h2>
                <Link href="/episodes">
                  <span className="flex items-center text-sm font-medium text-primary hover:underline cursor-pointer group">
                    View all <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentEpisodes.map((episode) => (
                  <EpisodeCard key={episode.id} episode={episode} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
