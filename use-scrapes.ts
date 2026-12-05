import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type ScrapeRequest, type ScrapeResponse } from "@shared/schema";
import { z } from "zod";

export function useScrapeHistory() {
  return useQuery({
    queryKey: [api.scrapes.list.path],
    queryFn: async () => {
      const res = await fetch(api.scrapes.list.path);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.scrapes.list.responses[200].parse(await res.json());
    },
  });
}

export function useScrape() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ScrapeRequest) => {
      // Validate input before sending
      const validatedInput = api.scrapes.process.input.parse(data);
      
      const res = await fetch(api.scrapes.process.path, {
        method: api.scrapes.process.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.scrapes.process.responses[400].parse(await res.json());
          throw new Error(error.message || "Invalid URL provided");
        }
        if (res.status === 500) {
          const error = api.scrapes.process.responses[500].parse(await res.json());
          throw new Error(error.message || "Failed to scrape URL");
        }
        throw new Error("An unexpected error occurred");
      }

      return api.scrapes.process.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scrapes.list.path] });
    },
  });
}

export function useDeleteScrape() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const path = api.scrapes.delete.path.replace(":id", id.toString());
      const res = await fetch(path, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete history item");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scrapes.list.path] });
    },
  });
}
