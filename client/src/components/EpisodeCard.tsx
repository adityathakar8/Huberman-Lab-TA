import { Link } from "wouter";
import { Clock, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { Episode } from "@shared/schema";

interface EpisodeCardProps {
  episode: Episode;
}

export function EpisodeCard({ episode }: EpisodeCardProps) {
  return (
    <Link href={`/episodes/${episode.id}`}>
      <div className="group relative flex flex-col h-full bg-card rounded-2xl overflow-hidden border border-border/50 transition-all duration-300 hover:shadow-xl hover:shadow-black/5 hover:border-border cursor-pointer">
        {/* Thumbnail Container */}
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img
            src={episode.thumbnailUrl}
            alt={episode.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="absolute bottom-3 right-3 px-2 py-1 rounded bg-black/80 backdrop-blur-sm text-white text-xs font-medium">
            {episode.duration}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-grow p-5">
          <h3 className="text-lg font-bold font-display leading-tight line-clamp-2 group-hover:text-primary/80 transition-colors">
            {episode.title}
          </h3>
          
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2 flex-grow">
            {episode.description}
          </p>

          <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground font-medium uppercase tracking-wider">
            <div className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              {format(new Date(episode.publishedAt), "MMM d, yyyy")}
            </div>
            
            {/* Show category pill if available */}
            {episode.categories && episode.categories.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px]">
                {episode.categories[0]}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
