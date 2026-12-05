import { useScrapeHistory, useDeleteScrape } from "@/hooks/use-scrapes";
import { formatDistanceToNow } from "date-fns";
import { Clock, Globe, ArrowRight, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface HistorySidebarProps {
  onSelectUrl: (url: string) => void;
}

export function HistorySidebar({ onSelectUrl }: HistorySidebarProps) {
  const { data: history, isLoading } = useScrapeHistory();
  const deleteMutation = useDeleteScrape();

  if (isLoading) return <div className="p-4 text-sm text-muted-foreground">Loading history...</div>;
  if (!history?.length) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider px-2">
        <Clock className="w-4 h-4" />
        <span>Recent Scrapes</span>
      </div>
      
      <div className="space-y-2">
        <AnimatePresence>
          {history.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group relative flex items-center"
            >
              <button
                onClick={() => onSelectUrl(item.url)}
                className="flex-1 text-left p-3 rounded-lg hover:bg-muted transition-all duration-200 border border-transparent hover:border-border pr-12"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate text-foreground group-hover:text-primary transition-colors">
                      {item.title || item.url}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1 truncate">
                      <Globe className="w-3 h-3" />
                      {new URL(item.url).hostname}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
                </div>
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 opacity-0 group-hover:opacity-100 h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate(item.id);
                }}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
