import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// ============================================
// API Hooks for Episodes, Categories, Chat
// ============================================

// GET /api/episodes
export function useEpisodes(params?: { q?: string; category?: string }) {
  const queryString = new URLSearchParams();
  if (params?.q) queryString.append("q", params.q);
  if (params?.category) queryString.append("category", params.category);

  const url = `${api.episodes.list.path}?${queryString.toString()}`;

  return useQuery({
    queryKey: [api.episodes.list.path, params],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch episodes");
      return api.episodes.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/episodes/:id
export function useEpisode(id: number) {
  return useQuery({
    queryKey: [api.episodes.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.episodes.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch episode");
      return api.episodes.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// POST /api/episodes/sync
export function useSyncEpisodes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.episodes.sync.path, {
        method: api.episodes.sync.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to sync episodes");
      return api.episodes.sync.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.episodes.list.path] });
    },
  });
}

// GET /api/categories
export function useCategories() {
  return useQuery({
    queryKey: [api.categories.list.path],
    queryFn: async () => {
      const res = await fetch(api.categories.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return api.categories.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/chat
export function useChat() {
  return useMutation({
    mutationFn: async (message: string) => {
      const validated = api.chat.message.input.parse({ message });
      const res = await fetch(api.chat.message.path, {
        method: api.chat.message.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.message.responses[200].parse(await res.json());
    },
  });
}
