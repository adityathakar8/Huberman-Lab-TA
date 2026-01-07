import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import axios from "axios";

// Constants
const HUBERMAN_CHANNEL_ID = "UC2D2CMWXMOVWx7giW1n3LIg";
const CATEGORIES = [
  { name: "Sleep", slug: "sleep" },
  { name: "Training & Fitness", slug: "training-fitness" },
  { name: "Cardio", slug: "cardio" },
  { name: "Strength", slug: "strength" },
  { name: "Hormones", slug: "hormones" },
  { name: "Dopamine & Motivation", slug: "dopamine-motivation" },
  { name: "Mental Health", slug: "mental-health" },
  { name: "Nutrition", slug: "nutrition" },
  { name: "Supplements", slug: "supplements" },
  { name: "Cold & Heat Exposure", slug: "cold-heat" },
  { name: "Focus & Productivity", slug: "focus-productivity" },
  { name: "Emotions & Relationships", slug: "emotions-relationships" },
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });

  // Initial seed of categories
  (async () => {
    const existing = await storage.getAllCategories();
    if (existing.length === 0) {
      for (const cat of CATEGORIES) {
        await storage.createCategory(cat.name, cat.slug);
      }
      console.log("Seeded categories");
    }
  })();

  app.get(api.episodes.list.path, async (req, res) => {
    try {
      const { q, category } = req.query;
      const episodes = await storage.searchEpisodes(q as string, category as string);
      res.json(episodes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to fetch episodes" });
    }
  });

  app.get(api.episodes.get.path, async (req, res) => {
    const episode = await storage.getEpisode(Number(req.params.id));
    if (!episode) {
      return res.status(404).json({ message: "Episode not found" });
    }
    res.json(episode);
  });

  app.get(api.categories.list.path, async (req, res) => {
    const categories = await storage.getAllCategories();
    res.json(categories);
  });

  app.post(api.episodes.sync.path, async (req, res) => {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "YOUTUBE_API_KEY not configured" });
    }

    try {
      // 1. Fetch videos from YouTube
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&channelId=${HUBERMAN_CHANNEL_ID}&part=snippet,id&order=date&maxResults=10&type=video`;
      const searchRes = await axios.get(searchUrl);
      const items = searchRes.data.items;

      let syncedCount = 0;

      for (const item of items) {
        const videoId = item.id.videoId;
        const existing = await storage.getEpisodeByVideoId(videoId);

        if (!existing) {
          // Fetch details for duration
          const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?key=${apiKey}&id=${videoId}&part=contentDetails,snippet`;
          const detailsRes = await axios.get(detailsUrl);
          const details = detailsRes.data.items[0];

          if (!details) continue;

          // Parse duration (PT1H30M15S -> 1h 30m)
          // Simple iso8601 parser needed, or just store string
          const duration = details.contentDetails.duration.replace("PT", "").toLowerCase(); 

          const episode = await storage.createEpisode({
            videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            publishedAt: new Date(item.snippet.publishedAt),
            duration,
            thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
          });

          // 2. AI Categorization
          try {
            const categorization = await openai.chat.completions.create({
              model: "gpt-4o",
              messages: [
                {
                  role: "system",
                  content: `You are a categorization engine for Huberman Lab podcasts. Categories: ${CATEGORIES.map(c => c.slug).join(", ")}. Return ONLY a JSON array of matching slugs.`
                },
                {
                  role: "user",
                  content: `Title: ${episode.title}\nDescription: ${episode.description}`
                }
              ],
              response_format: { type: "json_object" }
            });

            const content = categorization.choices[0].message.content || "{\"categories\": []}";
            const result = JSON.parse(content);
            const cats = result.categories || [];
            
            if (cats.length > 0) {
              await storage.updateEpisode(episode.id, { categories: cats });
            }
          } catch (aiErr) {
            console.error("AI Categorization failed", aiErr);
          }

          syncedCount++;
        }
      }

      res.json({ message: "Sync complete", count: syncedCount });
    } catch (err: any) {
      console.error("YouTube sync failed:", err.message);
      res.status(500).json({ message: "Sync failed: " + err.message });
    }
  });

  app.post(api.chat.message.path, async (req, res) => {
    try {
      const { message } = api.chat.message.input.parse(req.body);

      // 1. Find relevant episodes using basic keyword search for now
      // (Vector search would be better but requires more setup)
      const relevantEpisodes = await storage.searchEpisodes(message);
      const topEpisodes = relevantEpisodes.slice(0, 3);

      if (topEpisodes.length === 0) {
        return res.json({ 
          response: "I couldn't find any specific Huberman Lab episodes discussing that topic. Could you try rephrasing or asking about a different topic?",
          sources: [] 
        });
      }

      // 2. Generate answer
      const context = topEpisodes.map(ep => 
        `Title: ${ep.title}\nDate: ${ep.publishedAt.toISOString()}\nSummary: ${ep.description}`
      ).join("\n\n");

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are the Huberman Lab AI Teaching Assistant. Answer the user's question based ONLY on the provided episode context. Be clear, evidence-based, and structured. Cite the episode titles. Do not hallucinate information not present in the context."
          },
          {
            role: "user",
            content: `Context:\n${context}\n\nQuestion: ${message}`
          }
        ]
      });

      res.json({
        response: completion.choices[0].message.content || "I apologize, I couldn't generate a response.",
        sources: topEpisodes
      });

    } catch (err) {
      console.error("Chat error:", err);
      res.status(500).json({ message: "Failed to generate response" });
    }
  });

  return httpServer;
}
