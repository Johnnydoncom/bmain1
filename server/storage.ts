import { type Admin, type InsertAdmin, type Block, type InsertBlock, type Transaction, type InsertTransaction, type TimelineBlock, type InsertTimelineBlock } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // Admin methods
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;

  // Block methods
  getAllBlocks(): Promise<Block[]>;
  getBlock(id: string): Promise<Block | undefined>;
  getBlockByNumber(blockNumber: number): Promise<Block | undefined>;
  createBlock(block: InsertBlock): Promise<Block>;
  updateBlock(id: string, block: Partial<InsertBlock>): Promise<Block | undefined>;
  deleteBlock(id: string): Promise<boolean>;

  // Transaction methods
  getAllTransactions(): Promise<Transaction[]>;
  getTransactionsByBlockId(blockId: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;

  // Timeline methods
  getAllTimelineBlocks(): Promise<TimelineBlock[]>;
  getTimelineBlock(id: string): Promise<TimelineBlock | undefined>;
  createTimelineBlock(timelineBlock: InsertTimelineBlock): Promise<TimelineBlock>;
  updateTimelineBlock(id: string, timelineBlock: Partial<InsertTimelineBlock>): Promise<TimelineBlock | undefined>;
  deleteTimelineBlock(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private admins: Map<string, Admin>;
  private blocks: Map<string, Block>;
  private transactions: Map<string, Transaction>;
  private timelineBlocks: Map<string, TimelineBlock>;

  constructor() {
    this.admins = new Map();
    this.blocks = new Map();
    this.transactions = new Map();
    this.timelineBlocks = new Map();

    // Initialize with default admin and sample data
    this.initializeData();
  }

  private async initializeData() {
    // Create default admin with bcrypt hashed password
    const adminId = randomUUID();
    const defaultAdmin: Admin = {
      id: adminId,
      username: "admin",
      password: await bcrypt.hash("admin123", 10),
    };
    this.admins.set(adminId, defaultAdmin);

    // Initialize with the exact data from the screenshots
    const currentBlock: Block = {
      id: randomUUID(),
      blockNumber: 909260,
      hash: "0000000...603df68",
      timestamp: new Date("2025-08-09T08:47:03Z"),
      size: "1.57",
      weight: "3.99",
      health: 100,
      feeSpanMin: "3.00",
      feeSpanMax: "709",
      medianFee: "4",
      totalFees: "0.046",
      subsidy: "3.125",
      miner: "Foundry USA",
      transactionCount: 3189,
    };
    this.blocks.set(currentBlock.id, currentBlock);

    // Sample transactions
    const coinbaseTransaction: Transaction = {
      id: randomUUID(),
      txHash: "619ed9840b1427e624845647fbe7e477faafde63c61b27230fe69e721e677f73",
      blockId: currentBlock.id,
      timestamp: new Date("2025-08-09T07:42:42Z"),
      amount: "3.16178875",
      fee: null,
      feeRate: null,
      type: "coinbase",
      status: "confirmed",
      confirmations: 12,
      confirmedAfter: "After 4 minutes",
      inputs: [],
      outputs: ["bc1qwzrryqr3ja8w7hnja2spmkgf...pqud7k38"],
      inputAmounts: [],
      outputAmounts: ["3.16178875"],
      isMultisig: false,
      multisigType: null,
      features: [],
      audit: "Expected in Block",
      size: 192,
      virtualSize: "109.5",
      adjustedVsize: "109.5",
      weight: 438,
      version: 2,
      locktime: 0,
      sigops: 1,
    };

    const regularTransaction: Transaction = {
      id: randomUUID(),
      txHash: "d99f747e8f318ec185fa8eb86fcd656c37e7a3f421f2e50d42c62a6c7b76e939",
      blockId: currentBlock.id,
      timestamp: new Date("2025-08-09T08:47:03Z"),
      amount: "0.00051362",
      fee: "1707",
      feeRate: "15.6",
      type: "regular",
      status: "confirmed",
      confirmations: 12,
      confirmedAfter: "After 4 minutes",
      inputs: ["bc1qzva7cpq3mywyn}xvqkv5de3xq...5vjqz27u"],
      outputs: ["bc1q2u}8u4t839ypvda8jsvu6d6...n985cml"],
      inputAmounts: ["0.00053069"],
      outputAmounts: ["0.00051362"],
      isMultisig: false,
      multisigType: null,
      features: ["SegWit", "Taproot", "RBF"],
      audit: "Expected in Block",
      size: 192,
      virtualSize: "109.5",
      adjustedVsize: "109.5",
      weight: 438,
      version: 2,
      locktime: 0,
      sigops: 1,
    };

    const multisigTransaction: Transaction = {
      id: randomUUID(),
      txHash: "91d31f713f5fbf333f5d0603234defa9a781657ce87b200ddb8264365069874a",
      blockId: currentBlock.id,
      timestamp: new Date("2025-08-09T07:42:42Z"),
      amount: "0.20221144",
      fee: "151",
      feeRate: "15.6",
      type: "multisig",
      status: "confirmed",
      confirmations: 12,
      confirmedAfter: "After 4 minutes",
      inputs: ["bc1qph7tuxzhv6nhwwjagj7rmc32s...kq35u0fm"],
      outputs: [
        "bc1qudv3nm7hlcguswfkz8qlGyu...msjs7xp2",
        "bc1qla5y9mk3c0qu39p2nhef42s...7sv9nvxj",
        "bc1q0wu0tqp2u3ftunjl0h0rsj9p...zqeq89pn"
      ],
      inputAmounts: ["0.20372288"],
      outputAmounts: ["0.01525450", "0.02123473", "0.16572221"],
      isMultisig: true,
      multisigType: "2 of 3",
      features: ["SegWit"],
      audit: "Expected in Block",
      size: 192,
      virtualSize: "109.5",
      adjustedVsize: "109.5",
      weight: 438,
      version: 2,
      locktime: 0,
      sigops: 1,
    };

    this.transactions.set(coinbaseTransaction.id, coinbaseTransaction);
    this.transactions.set(regularTransaction.id, regularTransaction);
    this.transactions.set(multisigTransaction.id, multisigTransaction);

    // Timeline blocks
    const timelineEntries: InsertTimelineBlock[] = [
      {
        blockNumber: null,
        feeRange: "~1 sat/vB",
        totalBTC: "0.008",
        transactionCount: 1208,
        timeIndicator: "In ~31 minutes",
        miningPool: null,
        colorTheme: "green",
        status: "upcoming",
        sortOrder: 1,
      },
      {
        blockNumber: null,
        feeRange: "~1 sat/vB",
        totalBTC: "0.01",
        transactionCount: 1971,
        timeIndicator: "In ~20 minutes",
        miningPool: null,
        colorTheme: "green",
        status: "upcoming",
        sortOrder: 2,
      },
      {
        blockNumber: null,
        feeRange: "~2 sat/vB",
        totalBTC: "0.017",
        transactionCount: 1432,
        timeIndicator: "In ~10 minutes",
        miningPool: null,
        colorTheme: "yellow",
        status: "upcoming",
        sortOrder: 3,
      },
      {
        blockNumber: null,
        feeRange: "~3 sat/vB",
        totalBTC: "0.03",
        transactionCount: 646,
        timeIndicator: "In ~5 minutes",
        miningPool: null,
        colorTheme: "orange",
        status: "upcoming",
        sortOrder: 4,
      },
      {
        blockNumber: 909260,
        feeRange: "~4 sat/vB",
        totalBTC: "0.046",
        transactionCount: 3189,
        timeIndicator: "10 minutes ago",
        miningPool: "Foundry USA",
        colorTheme: "purple",
        status: "current",
        sortOrder: 5,
      },
      {
        blockNumber: 909261,
        feeRange: "~3 sat/vB",
        totalBTC: "0.04",
        transactionCount: 1569,
        timeIndicator: "4 minutes ago",
        miningPool: "AntPool",
        colorTheme: "purple",
        status: "confirmed",
        sortOrder: 6,
      },
    ];

    timelineEntries.forEach(entry => {
      const timelineBlock: TimelineBlock = {
        id: randomUUID(),
        blockNumber: entry.blockNumber ?? null,
        feeRange: entry.feeRange,
        totalBTC: entry.totalBTC,
        transactionCount: entry.transactionCount,
        timeIndicator: entry.timeIndicator,
        miningPool: entry.miningPool ?? null,
        colorTheme: entry.colorTheme,
        status: entry.status,
        sortOrder: entry.sortOrder,
      };
      this.timelineBlocks.set(timelineBlock.id, timelineBlock);
    });
  }

  // Admin methods
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    return Array.from(this.admins.values()).find(admin => admin.username === username);
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const id = randomUUID();
    const admin: Admin = { ...insertAdmin, id };
    this.admins.set(id, admin);
    return admin;
  }

  // Block methods
  async getAllBlocks(): Promise<Block[]> {
    return Array.from(this.blocks.values()).sort((a, b) => b.blockNumber - a.blockNumber);
  }

  async getBlock(id: string): Promise<Block | undefined> {
    return this.blocks.get(id);
  }

  async getBlockByNumber(blockNumber: number): Promise<Block | undefined> {
    return Array.from(this.blocks.values()).find(block => block.blockNumber === blockNumber);
  }

  async createBlock(insertBlock: InsertBlock): Promise<Block> {
    const id = randomUUID();
    const block: Block = { 
      ...insertBlock, 
      id,
      health: insertBlock.health ?? 100,
    };
    this.blocks.set(id, block);
    return block;
  }

  async updateBlock(id: string, updateData: Partial<InsertBlock>): Promise<Block | undefined> {
    const block = this.blocks.get(id);
    if (!block) return undefined;
    
    const updatedBlock = { ...block, ...updateData };
    this.blocks.set(id, updatedBlock);
    return updatedBlock;
  }

  async deleteBlock(id: string): Promise<boolean> {
    return this.blocks.delete(id);
  }

  // Transaction methods
  async getAllTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getTransactionsByBlockId(blockId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(tx => tx.blockId === blockId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = { 
      ...insertTransaction, 
      id,
      status: insertTransaction.status ?? "confirmed",
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: string, updateData: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    
    const updatedTransaction = { ...transaction, ...updateData };
    this.transactions.set(id, updatedTransaction);
    return updatedTransaction;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.transactions.delete(id);
  }

  // Timeline methods
  async getAllTimelineBlocks(): Promise<TimelineBlock[]> {
    return Array.from(this.timelineBlocks.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getTimelineBlock(id: string): Promise<TimelineBlock | undefined> {
    return this.timelineBlocks.get(id);
  }

  async createTimelineBlock(insertTimelineBlock: InsertTimelineBlock): Promise<TimelineBlock> {
    const id = randomUUID();
    const timelineBlock: TimelineBlock = { 
      ...insertTimelineBlock, 
      id,
      blockNumber: insertTimelineBlock.blockNumber ?? null,
      miningPool: insertTimelineBlock.miningPool ?? null,
    };
    this.timelineBlocks.set(id, timelineBlock);
    return timelineBlock;
  }

  async updateTimelineBlock(id: string, updateData: Partial<InsertTimelineBlock>): Promise<TimelineBlock | undefined> {
    const timelineBlock = this.timelineBlocks.get(id);
    if (!timelineBlock) return undefined;
    
    const updatedTimelineBlock = { ...timelineBlock, ...updateData };
    this.timelineBlocks.set(id, updatedTimelineBlock);
    return updatedTimelineBlock;
  }

  async deleteTimelineBlock(id: string): Promise<boolean> {
    return this.timelineBlocks.delete(id);
  }
}

export const storage = new MemStorage();
