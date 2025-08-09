import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { insertBlockSchema, insertTransactionSchema, insertTimelineBlockSchema, loginSchema } from "@shared/schema";

declare module "express-session" {
  interface SessionData {
    adminId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || "bitcoin-explorer-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }));

  // Middleware to check admin authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.adminId = admin.id;
      res.json({ message: "Login successful", admin: { id: admin.id, username: admin.username } });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.session.adminId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json({ adminId: req.session.adminId });
  });

  // Block routes
  app.get("/api/blocks", async (req, res) => {
    try {
      const blocks = await storage.getAllBlocks();
      res.json(blocks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blocks" });
    }
  });

  app.get("/api/blocks/:id", async (req, res) => {
    try {
      const block = await storage.getBlock(req.params.id);
      if (!block) {
        return res.status(404).json({ message: "Block not found" });
      }
      res.json(block);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch block" });
    }
  });

  app.get("/api/blocks/number/:blockNumber", async (req, res) => {
    try {
      const blockNumber = parseInt(req.params.blockNumber);
      const block = await storage.getBlockByNumber(blockNumber);
      if (!block) {
        return res.status(404).json({ message: "Block not found" });
      }
      res.json(block);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch block" });
    }
  });

  app.post("/api/blocks", requireAuth, async (req, res) => {
    try {
      const blockData = insertBlockSchema.parse(req.body);
      const block = await storage.createBlock(blockData);
      res.status(201).json(block);
    } catch (error) {
      res.status(400).json({ message: "Invalid block data" });
    }
  });

  app.put("/api/blocks/:id", requireAuth, async (req, res) => {
    try {
      const blockData = insertBlockSchema.partial().parse(req.body);
      const block = await storage.updateBlock(req.params.id, blockData);
      if (!block) {
        return res.status(404).json({ message: "Block not found" });
      }
      res.json(block);
    } catch (error) {
      res.status(400).json({ message: "Invalid block data" });
    }
  });

  app.delete("/api/blocks/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteBlock(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Block not found" });
      }
      res.json({ message: "Block deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete block" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const blockId = req.query.blockId as string;
      let transactions;
      
      if (blockId) {
        transactions = await storage.getTransactionsByBlockId(blockId);
      } else {
        transactions = await storage.getAllTransactions();
      }
      
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  app.post("/api/transactions", requireAuth, async (req, res) => {
    try {
      const transactionData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(transactionData);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  app.put("/api/transactions/:id", requireAuth, async (req, res) => {
    try {
      const transactionData = insertTransactionSchema.partial().parse(req.body);
      const transaction = await storage.updateTransaction(req.params.id, transactionData);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  app.delete("/api/transactions/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteTransaction(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json({ message: "Transaction deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Timeline routes
  app.get("/api/timeline", async (req, res) => {
    try {
      const timelineBlocks = await storage.getAllTimelineBlocks();
      res.json(timelineBlocks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch timeline" });
    }
  });

  app.post("/api/timeline", requireAuth, async (req, res) => {
    try {
      const timelineData = insertTimelineBlockSchema.parse(req.body);
      const timelineBlock = await storage.createTimelineBlock(timelineData);
      res.status(201).json(timelineBlock);
    } catch (error) {
      res.status(400).json({ message: "Invalid timeline data" });
    }
  });

  app.put("/api/timeline/:id", requireAuth, async (req, res) => {
    try {
      const timelineData = insertTimelineBlockSchema.partial().parse(req.body);
      const timelineBlock = await storage.updateTimelineBlock(req.params.id, timelineData);
      if (!timelineBlock) {
        return res.status(404).json({ message: "Timeline block not found" });
      }
      res.json(timelineBlock);
    } catch (error) {
      res.status(400).json({ message: "Invalid timeline data" });
    }
  });

  app.delete("/api/timeline/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteTimelineBlock(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Timeline block not found" });
      }
      res.json({ message: "Timeline block deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete timeline block" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
