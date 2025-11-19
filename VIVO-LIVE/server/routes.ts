import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { SupabaseStorage } from "./supabase-storage";
import { z } from "zod";

const storage = new SupabaseStorage();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // API Routes
  
  // Get current user from Supabase Auth
  app.get("/api/user/me", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { getAuthenticatedUser } = await import('./supabase');
      const authUser = await getAuthenticatedUser(authHeader);
      
      if (!authUser) {
        return res.status(401).json({ error: "Invalid token" });
      }

      const user = await storage.getUser(authUser.id);
      if (!user) {
        return res.status(404).json({ error: "User profile not found" });
      }
      
      return res.json(user);
    } catch (error) {
      return res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Get all streams
  app.get("/api/streams", async (req, res) => {
    try {
      const { tab } = req.query;
      const streams = await storage.getStreams({ isLive: true });
      return res.json(streams);
    } catch (error) {
      return res.status(500).json({ error: "Failed to get streams" });
    }
  });

  // Get single stream
  app.get("/api/streams/:id", async (req, res) => {
    try {
      const stream = await storage.getStream(req.params.id);
      if (!stream) {
        return res.status(404).json({ error: "Stream not found" });
      }
      return res.json(stream);
    } catch (error) {
      return res.status(500).json({ error: "Failed to get stream" });
    }
  });

  // Get stream messages
  app.get("/api/streams/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getStreamMessages(req.params.id);
      return res.json(messages);
    } catch (error) {
      return res.status(500).json({ error: "Failed to get messages" });
    }
  });

  // Get all gifts
  app.get("/api/gifts", async (req, res) => {
    try {
      const gifts = await storage.getGifts();
      return res.json(gifts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to get gifts" });
    }
  });

  // WebSocket for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  interface ConnectedClient {
    ws: WebSocket;
    streamId?: string;
    userId?: string;
    username?: string;
  }

  const clients = new Map<WebSocket, ConnectedClient>();

  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection');
    clients.set(ws, { ws });

    ws.on('message', async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        const client = clients.get(ws);

        if (message.type === 'join') {
          // Client joining a stream
          if (client) {
            client.streamId = message.streamId;
            client.userId = message.userId;
            client.username = message.username;
            clients.set(ws, client);
          }
          
          // Update viewer count (safely handle null/undefined)
          const stream = await storage.getStream(message.streamId);
          if (stream) {
            const currentCount = stream.viewerCount || 0;
            await storage.updateStream(message.streamId, {
              viewerCount: currentCount + 1,
            });
          }
        } else if (message.type === 'chat') {
          // New chat message
          const chatMessage = await storage.createChatMessage({
            streamId: message.streamId,
            userId: message.userId,
            username: message.username,
            message: message.message,
            isGift: false,
          });

          // Broadcast to all clients in the same stream
          clients.forEach((c) => {
            if (c.streamId === message.streamId && c.ws.readyState === WebSocket.OPEN) {
              c.ws.send(JSON.stringify({
                type: 'chat',
                data: chatMessage,
              }));
            }
          });
        } else if (message.type === 'gift') {
          // Send a gift
          const chatMessage = await storage.createChatMessage({
            streamId: message.streamId,
            userId: message.userId,
            username: message.username,
            message: '',
            isGift: true,
            giftName: message.giftName,
          });

          // Update battle score if it's a battle
          if (message.isBattle) {
            const stream = await storage.getStream(message.streamId);
            if (stream && stream.isBattle) {
              const score = message.giftPrice || 0;
              await storage.updateStream(message.streamId, {
                battleScore1: (stream.battleScore1 || 0) + score,
              });
            }
          }

          // Broadcast gift to all clients in the stream
          clients.forEach((c) => {
            if (c.streamId === message.streamId && c.ws.readyState === WebSocket.OPEN) {
              c.ws.send(JSON.stringify({
                type: 'gift',
                data: chatMessage,
              }));
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', async () => {
      const client = clients.get(ws);
      if (client?.streamId) {
        // Update viewer count (safely handle null/undefined and prevent negatives)
        const stream = await storage.getStream(client.streamId);
        if (stream) {
          const currentCount = stream.viewerCount || 0;
          await storage.updateStream(client.streamId, {
            viewerCount: Math.max(0, currentCount - 1),
          });
        }
      }
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  return httpServer;
}
