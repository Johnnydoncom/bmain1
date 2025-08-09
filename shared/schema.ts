import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const blocks = pgTable("blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blockNumber: integer("block_number").notNull().unique(),
  hash: text("hash").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  size: decimal("size", { precision: 10, scale: 2 }).notNull(),
  weight: decimal("weight", { precision: 10, scale: 2 }).notNull(),
  health: integer("health").notNull().default(100),
  feeSpanMin: decimal("fee_span_min", { precision: 10, scale: 2 }).notNull(),
  feeSpanMax: decimal("fee_span_max", { precision: 10, scale: 2 }).notNull(),
  medianFee: decimal("median_fee", { precision: 10, scale: 2 }).notNull(),
  totalFees: decimal("total_fees", { precision: 18, scale: 8 }).notNull(),
  subsidy: decimal("subsidy", { precision: 18, scale: 8 }).notNull(),
  miner: text("miner").notNull(),
  transactionCount: integer("transaction_count").notNull(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  txHash: text("tx_hash").notNull().unique(),
  blockId: varchar("block_id").references(() => blocks.id).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  fee: decimal("fee", { precision: 10, scale: 2 }),
  feeRate: decimal("fee_rate", { precision: 10, scale: 2 }),
  type: text("type").notNull(), // 'regular', 'coinbase', 'multisig'
  status: text("status").notNull().default("confirmed"), // 'confirmed', 'pending', 'failed'
  confirmations: integer("confirmations").default(12),
  confirmedAfter: text("confirmed_after").default("After 4 minutes"),
  inputs: text("inputs").array(), // JSON array of input addresses
  outputs: text("outputs").array(), // JSON array of output addresses
  inputAmounts: text("input_amounts").array(), // Amounts for each input
  outputAmounts: text("output_amounts").array(), // Amounts for each output
  isMultisig: boolean("is_multisig").default(false),
  multisigType: text("multisig_type"), // e.g., "2 of 3"
  features: text("features").array(), // ['SegWit', 'Taproot', 'RBF']
  audit: text("audit").default("Expected in Block"),
  size: integer("size").default(192),
  virtualSize: decimal("virtual_size", { precision: 10, scale: 1 }).default("109.5"),
  adjustedVsize: decimal("adjusted_vsize", { precision: 10, scale: 1 }).default("109.5"),
  weight: integer("weight").default(438),
  version: integer("version").default(2),
  locktime: integer("locktime").default(0),
  sigops: integer("sigops").default(1),
});

export const timelineBlocks = pgTable("timeline_blocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blockNumber: integer("block_number"),
  feeRange: text("fee_range").notNull(),
  totalBTC: decimal("total_btc", { precision: 18, scale: 8 }).notNull(),
  transactionCount: integer("transaction_count").notNull(),
  timeIndicator: text("time_indicator").notNull(),
  miningPool: text("mining_pool"),
  colorTheme: text("color_theme").notNull(), // 'green', 'yellow', 'orange', 'purple'
  status: text("status").notNull(), // 'upcoming', 'current', 'confirmed'
  sortOrder: integer("sort_order").notNull(),
});

export const insertAdminSchema = createInsertSchema(admins).pick({
  username: true,
  password: true,
});

export const insertBlockSchema = createInsertSchema(blocks).omit({
  id: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
});

export const insertTimelineBlockSchema = createInsertSchema(timelineBlocks).omit({
  id: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Block = typeof blocks.$inferSelect;
export type InsertBlock = z.infer<typeof insertBlockSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type TimelineBlock = typeof timelineBlocks.$inferSelect;
export type InsertTimelineBlock = z.infer<typeof insertTimelineBlockSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
