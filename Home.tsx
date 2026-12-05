import { useState } from "react";
import { useScrape, useScrapeHistory } from "@/hooks/use-scrapes";
import { CodeBlock } from "@/components/CodeBlock";
import { StatsCard } from "@/components/StatsCard";
import { HistorySidebar } from "@/components/HistorySidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Code, 
  FileJson, 
  Palette, 
  Layout, 
  Globe, 
  Database,
  Loader2,
  Sparkles,
  ExternalLink,
  ShieldAlert
} from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { type ScrapeResponse } from "@shared/schema";

import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const [url, setUrl] = useState("");
  const { mutate: scrape, isPending, error, data } = useScrape();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL including http:// or https://",
        variant: "destructive",
      });
      return;
    }

    scrape({ url });
  };

  const handleHistorySelect = (selectedUrl: string) => {
    setUrl(selectedUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    scrape({ url: selectedUrl });
  };

  return (
    <div className="min-h-screen bg-background bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        
        {/* Header */}
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-4">
              Extract web data <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
                in seconds.
              </span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Enter any URL to instantly extract HTML, CSS, JavaScript, and metadata. 
              Powerful scraping made simple and beautiful.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 lg:gap-12">
          {/* Main Content */}
          <main className="space-y-8">
            {/* Search Input */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="relative z-10"
            >
              <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-200"></div>
                <div className="relative flex gap-2 p-2 bg-card rounded-xl border border-border shadow-xl">
                  <div className="relative flex-1">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                      <Globe className="w-5 h-5" />
                    </div>
                    <Input
                      type="url"
                      placeholder="https://example.com"
                      className="w-full pl-12 h-14 text-lg border-0 bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground/50"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                  <Button 
                    size="lg" 
                    className="h-14 px-8 rounded-lg text-lg font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Scraping...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Scrape
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3"
                >
                  <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{error.message}</p>
                </motion.div>
              )}
            </motion.div>

            {/* Results */}
            {data && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatsCard 
                    icon={Layout} 
                    label="Page Title" 
                    value={data.meta.title.length > 20 ? data.meta.title.substring(0, 20) + '...' : data.meta.title} 
                    delay={100} 
                  />
                  <StatsCard 
                    icon={Code} 
                    label="HTML Size" 
                    value={`${(data.html.length / 1024).toFixed(2)} KB`} 
                    delay={200} 
                  />
                  <StatsCard 
                    icon={Palette} 
                    label="CSS Files" 
                    value={data.css.length} 
                    delay={300} 
                  />
                  <StatsCard 
                    icon={FileJson} 
                    label="JS Scripts" 
                    value={data.js.length} 
                    delay={400} 
                  />
                </div>

                {/* Content Tabs */}
                <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                  <Tabs defaultValue="full" className="w-full">
                    <div className="border-b border-border bg-muted/30 px-6 py-4 flex items-center justify-between flex-wrap gap-4">
                      <TabsList className="bg-background/50 border border-border/50">
                        <TabsTrigger value="full" className="gap-2">
                          <Code className="w-4 h-4" /> Full Code
                        </TabsTrigger>
                        <TabsTrigger value="html" className="gap-2">
                          <Layout className="w-4 h-4" /> HTML
                        </TabsTrigger>
                        <TabsTrigger value="css" className="gap-2">
                          <Palette className="w-4 h-4" /> CSS
                        </TabsTrigger>
                        <TabsTrigger value="js" className="gap-2">
                          <Code className="w-4 h-4" /> JavaScript
                        </TabsTrigger>
                        <TabsTrigger value="meta" className="gap-2">
                          <Database className="w-4 h-4" /> Metadata
                        </TabsTrigger>
                      </TabsList>

                      <a 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
                      >
                        Visit Site <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="p-6 bg-card">
                      <TabsContent value="full" className="mt-0 focus-visible:outline-none">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold font-display">Combined Source</h3>
                            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                              Complete File
                            </span>
                          </div>
                          <CodeBlock 
                            language="html" 
                            code={`<!DOCTYPE html>\n<html>\n<head>\n  <title>${data.meta.title}</title>\n  <style>\n${data.css.filter((c: any) => c.type === 'inline').map((c: any) => c.content).join('\n')}\n  </style>\n</head>\n<body>\n${data.html}\n  <script>\n${data.js.filter((j: any) => j.type === 'inline').map((j: any) => j.content).join('\n')}\n  </script>\n</body>\n</html>`} 
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="html" className="mt-0 focus-visible:outline-none">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold font-display">HTML Content</h3>
                            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                              {(data.html.length / 1024).toFixed(2)} KB
                            </span>
                          </div>
                          <CodeBlock code={data.html} language="html" />
                        </div>
                      </TabsContent>

                      <TabsContent value="css" className="mt-0 focus-visible:outline-none">
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold font-display">Stylesheets</h3>
                            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                              {data.css.length} sources
                            </span>
                          </div>
                          
                          {data.css.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                              No CSS found on this page.
                            </div>
                          ) : (
                            data.css.map((item: any, idx: number) => (
                              <div key={idx} className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <span className="uppercase text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                                    {item.type}
                                  </span>
                                  {item.url && <span className="truncate font-mono">{item.url}</span>}
                                </div>
                                {item.content ? (
                                  <CodeBlock code={item.content} language="css" />
                                ) : (
                                  <div className="p-4 rounded-lg border border-border bg-muted/30 italic text-sm text-muted-foreground">
                                    External stylesheet linked. Content not fetched.
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </TabsContent>

                      <TabsContent value="js" className="mt-0 focus-visible:outline-none">
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold font-display">Scripts</h3>
                            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                              {data.js.length} sources
                            </span>
                          </div>

                          {data.js.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                              No scripts found on this page.
                            </div>
                          ) : (
                            data.js.map((item: any, idx: number) => (
                              <div key={idx} className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <span className="uppercase text-[10px] font-bold bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/20">
                                    {item.type}
                                  </span>
                                  {item.url && <span className="truncate font-mono">{item.url}</span>}
                                </div>
                                {item.content ? (
                                  <CodeBlock code={item.content} language="javascript" />
                                ) : (
                                  <div className="p-4 rounded-lg border border-border bg-muted/30 italic text-sm text-muted-foreground">
                                    External script linked. Content not fetched.
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </TabsContent>

                      <TabsContent value="meta" className="mt-0 focus-visible:outline-none">
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold font-display">Metadata</h3>
                          <div className="grid gap-4">
                            <div className="p-4 rounded-xl bg-muted/30 border border-border">
                              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Page Title</span>
                              <p className="mt-1 font-medium">{data.meta.title || "No title found"}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-muted/30 border border-border">
                              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Description</span>
                              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                                {data.meta.description || "No description found"}
                              </p>
                            </div>
                            {data.meta.icon && (
                              <div className="p-4 rounded-xl bg-muted/30 border border-border">
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Favicon</span>
                                <div className="mt-2 flex items-center gap-3">
                                  <img 
                                    src={data.meta.icon.startsWith('http') ? data.meta.icon : new URL(data.meta.icon, url).toString()} 
                                    alt="Favicon" 
                                    className="w-8 h-8 rounded-md bg-white p-1"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                  />
                                  <code className="text-xs bg-black/5 dark:bg-white/10 px-2 py-1 rounded">
                                    {data.meta.icon}
                                  </code>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="mt-6 pt-6 border-t border-border">
                            <h4 className="text-sm font-semibold mb-3">Raw Metadata JSON</h4>
                            <CodeBlock code={JSON.stringify(data.meta, null, 2)} language="json" />
                          </div>
                        </div>
                      </TabsContent>
                    </div>
                  </Tabs>
                </div>
              </motion.div>
            )}
          </main>

          {/* Sidebar (History) */}
          <aside className="hidden lg:block space-y-6">
            <div className="sticky top-8">
              <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                <HistorySidebar onSelectUrl={handleHistorySelect} />
              </div>

              {/* Tips Card */}
              <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/10">
                <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Pro Tip
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Try inspecting the Network tab in your browser dev tools to see even more detailed request information while scraping.
                </p>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
