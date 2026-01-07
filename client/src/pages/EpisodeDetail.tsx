import { Navigation } from "@/components/Navigation";
import { useEpisode } from "@/hooks/use-episodes";
import { Loader2, Calendar, Clock, Play, ArrowLeft, Tag } from "lucide-react";
import { useRoute, Link } from "wouter";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function EpisodeDetail() {
  const [, params] = useRoute("/episodes/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const { data: episode, isLoading } = useEpisode(id);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="flex h-screen items-center justify-center bg-background flex-col gap-4">
        <h1 className="text-2xl font-bold">Episode not found</h1>
        <Link href="/episodes" className="text-primary hover:underline">Return to list</Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background font-sans">
      <Navigation />
      
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
          
          <Link href="/episodes">
            <span className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 cursor-pointer transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to episodes
            </span>
          </Link>

          <article>
            {/* Header */}
            <header className="mb-8">
              <h1 className="text-3xl md:text-5xl font-display font-bold leading-tight mb-6">
                {episode.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium uppercase tracking-wide">
                <div className="flex items-center bg-secondary px-3 py-1.5 rounded-lg">
                  <Calendar className="w-4 h-4 mr-2" />
                  {format(new Date(episode.publishedAt), "MMMM d, yyyy")}
                </div>
                <div className="flex items-center bg-secondary px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4 mr-2" />
                  {episode.duration}
                </div>
                {episode.categories?.map((cat, i) => (
                  <div key={i} className="flex items-center border border-border px-3 py-1.5 rounded-lg">
                    <Tag className="w-3.5 h-3.5 mr-2" />
                    {cat}
                  </div>
                ))}
              </div>
            </header>

            {/* Media & Action */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="lg:col-span-2 aspect-video rounded-2xl overflow-hidden shadow-2xl shadow-black/10 border border-border"
              >
                <img 
                  src={episode.thumbnailUrl} 
                  alt={episode.title}
                  className="w-full h-full object-cover"
                />
              </motion.div>

              <div className="lg:col-span-1 flex flex-col justify-center space-y-4">
                <a 
                  href={`https://youtube.com/watch?v=${episode.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <button className="w-full py-4 rounded-xl bg-[#FF0000] text-white font-bold text-lg hover:bg-red-700 hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center">
                    <Play className="w-5 h-5 mr-2 fill-current" />
                    Watch on YouTube
                  </button>
                </a>
                
                <div className="p-6 rounded-2xl bg-secondary/50 border border-border/50">
                  <h3 className="font-bold text-lg mb-2 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                    AI Insight
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    This episode has been processed. Use the AI Assistant to ask specific questions about the topics covered here.
                  </p>
                  <Link href="/chat">
                    <button className="mt-4 w-full py-2.5 rounded-lg border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all text-sm">
                      Ask AI about this
                    </button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Description & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-8">
                {episode.summary && (
                  <section className="bg-primary/5 p-8 rounded-2xl border border-primary/10">
                    <h2 className="text-xl font-display font-bold mb-4 flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-primary" />
                      AI Summary
                    </h2>
                    <div className="prose prose-stone max-w-none text-muted-foreground">
                      <p>{episode.summary}</p>
                    </div>
                  </section>
                )}

                <section>
                  <h2 className="text-2xl font-display font-bold mb-4">Description</h2>
                  <div className="prose prose-lg prose-stone max-w-none text-muted-foreground whitespace-pre-line">
                    {episode.description}
                  </div>
                </section>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
