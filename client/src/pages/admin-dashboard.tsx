import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Navigation } from "@/components/navigation";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Box, RefreshCw, Trash2, Edit, Plus, Clock } from "lucide-react";
import { type Block, type Transaction, type TimelineBlock } from "@shared/schema";

const blockFormSchema = z.object({
  blockNumber: z.coerce.number().min(1),
  hash: z.string().min(1),
  timestamp: z.string().min(1),
  size: z.coerce.number().min(0),
  weight: z.coerce.number().min(0),
  health: z.coerce.number().min(0).max(100).default(100),
  feeSpanMin: z.coerce.number().min(0),
  feeSpanMax: z.coerce.number().min(0),
  medianFee: z.coerce.number().min(0),
  totalFees: z.coerce.number().min(0),
  subsidy: z.coerce.number().min(0).default(3.125),
  miner: z.string().min(1),
  transactionCount: z.coerce.number().min(0),
});

const transactionFormSchema = z.object({
  txHash: z.string().min(1),
  blockId: z.string().min(1),
  timestamp: z.string().min(1),
  amount: z.coerce.number().min(0),
  fee: z.coerce.number().min(0).optional(),
  type: z.enum(["regular", "coinbase", "multisig"]),
  status: z.enum(["confirmed", "pending", "failed"]).default("confirmed"),
  inputs: z.string().optional(),
  outputs: z.string().optional(),
  isMultisig: z.boolean().default(false),
  multisigType: z.string().optional(),
});

const timelineFormSchema = z.object({
  blockNumber: z.coerce.number().optional(),
  feeRange: z.string().min(1),
  totalBTC: z.coerce.number().min(0),
  transactionCount: z.coerce.number().min(0),
  timeIndicator: z.string().min(1),
  miningPool: z.string().optional(),
  colorTheme: z.enum(["green", "yellow", "orange", "purple"]),
  status: z.enum(["upcoming", "current", "confirmed"]),
  sortOrder: z.coerce.number().min(1),
});

type BlockFormData = z.infer<typeof blockFormSchema>;
type TransactionFormData = z.infer<typeof transactionFormSchema>;
type TimelineFormData = z.infer<typeof timelineFormSchema>;

export default function AdminDashboard() {
  return (
    <ProtectedRoute>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState("blocks");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const { data: blocks, isLoading: blocksLoading } = useQuery<Block[]>({
    queryKey: ["/api/blocks"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: timelineBlocks, isLoading: timelineLoading } = useQuery<TimelineBlock[]>({
    queryKey: ["/api/timeline"],
  });

  // Block form
  const blockForm = useForm<BlockFormData>({
    resolver: zodResolver(blockFormSchema),
  });

  const createBlockMutation = useMutation({
    mutationFn: (data: BlockFormData) => 
      apiRequest("POST", "/api/blocks", {
        ...data,
        timestamp: new Date(data.timestamp).toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocks"] });
      blockForm.reset();
      toast({ title: "Block created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create block", variant: "destructive" });
    },
  });

  // Transaction form
  const transactionForm = useForm<TransactionFormData>({
    resolver: zodResolver(transactionFormSchema),
  });

  const createTransactionMutation = useMutation({
    mutationFn: (data: TransactionFormData) => 
      apiRequest("POST", "/api/transactions", {
        ...data,
        timestamp: new Date(data.timestamp).toISOString(),
        inputs: data.inputs ? data.inputs.split(",").map(s => s.trim()) : [],
        outputs: data.outputs ? data.outputs.split(",").map(s => s.trim()) : [],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      transactionForm.reset();
      toast({ title: "Transaction created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create transaction", variant: "destructive" });
    },
  });

  // Timeline form
  const timelineForm = useForm<TimelineFormData>({
    resolver: zodResolver(timelineFormSchema),
  });

  const createTimelineMutation = useMutation({
    mutationFn: (data: TimelineFormData) => 
      apiRequest("POST", "/api/timeline", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timeline"] });
      timelineForm.reset();
      toast({ title: "Timeline entry created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create timeline entry", variant: "destructive" });
    },
  });

  const deleteBlockMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/blocks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocks"] });
      toast({ title: "Block deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete block", variant: "destructive" });
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/transactions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Transaction deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete transaction", variant: "destructive" });
    },
  });

  const deleteTimelineMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/timeline/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timeline"] });
      toast({ title: "Timeline entry deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete timeline entry", variant: "destructive" });
    },
  });

  return (
    <div className="min-h-screen bg-mempool-dark-900 text-mempool-text-100">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-mempool-text-400">Manage blockchain data and system configuration</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-mempool-dark-800 border border-mempool-dark-600">
            <TabsTrigger value="blocks" className="data-[state=active]:bg-mempool-bitcoin">
              <Box className="mr-2 h-4 w-4" />
              Blocks
            </TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-mempool-bitcoin">
              <RefreshCw className="mr-2 h-4 w-4" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="timeline" className="data-[state=active]:bg-mempool-bitcoin">
              <Clock className="mr-2 h-4 w-4" />
              Timeline
            </TabsTrigger>
          </TabsList>

          {/* Blocks Tab */}
          <TabsContent value="blocks" className="space-y-6">
            <Card className="bg-mempool-dark-800 border-mempool-dark-600">
              <CardHeader>
                <CardTitle className="text-white">Block Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <form
                  onSubmit={blockForm.handleSubmit((data) => createBlockMutation.mutate(data))}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <Label className="text-mempool-text-300">Block Number</Label>
                    <Input
                      {...blockForm.register("blockNumber")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Hash</Label>
                    <Input
                      {...blockForm.register("hash")}
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Timestamp</Label>
                    <Input
                      {...blockForm.register("timestamp")}
                      type="datetime-local"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Size (MB)</Label>
                    <Input
                      {...blockForm.register("size")}
                      type="number"
                      step="0.01"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Weight (MWU)</Label>
                    <Input
                      {...blockForm.register("weight")}
                      type="number"
                      step="0.01"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Total Fees (BTC)</Label>
                    <Input
                      {...blockForm.register("totalFees")}
                      type="number"
                      step="0.00000001"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Miner</Label>
                    <Input
                      {...blockForm.register("miner")}
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Transaction Count</Label>
                    <Input
                      {...blockForm.register("transactionCount")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button
                      type="submit"
                      disabled={createBlockMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {createBlockMutation.isPending ? "Creating..." : "Create Block"}
                    </Button>
                  </div>
                </form>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-mempool-dark-600">
                        <TableHead className="text-mempool-text-400">Block</TableHead>
                        <TableHead className="text-mempool-text-400">Hash</TableHead>
                        <TableHead className="text-mempool-text-400">Timestamp</TableHead>
                        <TableHead className="text-mempool-text-400">Transactions</TableHead>
                        <TableHead className="text-mempool-text-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {blocks?.map((block) => (
                        <TableRow key={block.id} className="border-mempool-dark-700">
                          <TableCell className="text-cyan-400">{block.blockNumber}</TableCell>
                          <TableCell className="font-mono text-sm text-mempool-text-200">
                            {block.hash}
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {new Date(block.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {block.transactionCount.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteBlockMutation.mutate(block.id)}
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card className="bg-mempool-dark-800 border-mempool-dark-600">
              <CardHeader>
                <CardTitle className="text-white">Transaction Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <form
                  onSubmit={transactionForm.handleSubmit((data) => createTransactionMutation.mutate(data))}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <Label className="text-mempool-text-300">Transaction Hash</Label>
                    <Input
                      {...transactionForm.register("txHash")}
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Block</Label>
                    <Select onValueChange={(value) => transactionForm.setValue("blockId", value)}>
                      <SelectTrigger className="bg-mempool-dark-700 border-mempool-dark-500 text-white">
                        <SelectValue placeholder="Select block" />
                      </SelectTrigger>
                      <SelectContent>
                        {blocks?.map((block) => (
                          <SelectItem key={block.id} value={block.id}>
                            Block {block.blockNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Amount (BTC)</Label>
                    <Input
                      {...transactionForm.register("amount")}
                      type="number"
                      step="0.00000001"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Fee (sat/vB)</Label>
                    <Input
                      {...transactionForm.register("fee")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Type</Label>
                    <Select onValueChange={(value) => transactionForm.setValue("type", value as any)}>
                      <SelectTrigger className="bg-mempool-dark-700 border-mempool-dark-500 text-white">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="coinbase">Coinbase</SelectItem>
                        <SelectItem value="multisig">Multisig</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Timestamp</Label>
                    <Input
                      {...transactionForm.register("timestamp")}
                      type="datetime-local"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button
                      type="submit"
                      disabled={createTransactionMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {createTransactionMutation.isPending ? "Creating..." : "Create Transaction"}
                    </Button>
                  </div>
                </form>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-mempool-dark-600">
                        <TableHead className="text-mempool-text-400">Hash</TableHead>
                        <TableHead className="text-mempool-text-400">Type</TableHead>
                        <TableHead className="text-mempool-text-400">Amount</TableHead>
                        <TableHead className="text-mempool-text-400">Fee</TableHead>
                        <TableHead className="text-mempool-text-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions?.map((tx) => (
                        <TableRow key={tx.id} className="border-mempool-dark-700">
                          <TableCell className="font-mono text-sm text-cyan-400">
                            {tx.txHash.slice(0, 16)}...
                          </TableCell>
                          <TableCell className="text-mempool-text-200">{tx.type}</TableCell>
                          <TableCell className="text-mempool-text-200">{tx.amount} BTC</TableCell>
                          <TableCell className="text-mempool-text-200">
                            {tx.fee ? `${tx.fee} sat/vB` : "N/A"}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteTransactionMutation.mutate(tx.id)}
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="space-y-6">
            <Card className="bg-mempool-dark-800 border-mempool-dark-600">
              <CardHeader>
                <CardTitle className="text-white">Timeline Block Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <form
                  onSubmit={timelineForm.handleSubmit((data) => createTimelineMutation.mutate(data))}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div>
                    <Label className="text-mempool-text-300">Block Number</Label>
                    <Input
                      {...timelineForm.register("blockNumber")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Fee Range</Label>
                    <Input
                      {...timelineForm.register("feeRange")}
                      placeholder="~1 sat/vB"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Total BTC</Label>
                    <Input
                      {...timelineForm.register("totalBTC")}
                      type="number"
                      step="0.001"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Transaction Count</Label>
                    <Input
                      {...timelineForm.register("transactionCount")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Time Indicator</Label>
                    <Input
                      {...timelineForm.register("timeIndicator")}
                      placeholder="In ~5 minutes"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Mining Pool</Label>
                    <Input
                      {...timelineForm.register("miningPool")}
                      placeholder="Foundry USA"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Color Theme</Label>
                    <Select onValueChange={(value) => timelineForm.setValue("colorTheme", value as any)}>
                      <SelectTrigger className="bg-mempool-dark-700 border-mempool-dark-500 text-white">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="green">Green (Low Fees)</SelectItem>
                        <SelectItem value="yellow">Yellow (Medium Fees)</SelectItem>
                        <SelectItem value="orange">Orange (High Fees)</SelectItem>
                        <SelectItem value="purple">Purple (Current Block)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Status</Label>
                    <Select onValueChange={(value) => timelineForm.setValue("status", value as any)}>
                      <SelectTrigger className="bg-mempool-dark-700 border-mempool-dark-500 text-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="current">Current</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-mempool-text-300">Sort Order</Label>
                    <Input
                      {...timelineForm.register("sortOrder")}
                      type="number"
                      className="bg-mempool-dark-700 border-mempool-dark-500 text-white"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Button
                      type="submit"
                      disabled={createTimelineMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      {createTimelineMutation.isPending ? "Creating..." : "Create Timeline Entry"}
                    </Button>
                  </div>
                </form>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-mempool-dark-600">
                        <TableHead className="text-mempool-text-400">Block</TableHead>
                        <TableHead className="text-mempool-text-400">Fee Range</TableHead>
                        <TableHead className="text-mempool-text-400">BTC</TableHead>
                        <TableHead className="text-mempool-text-400">Transactions</TableHead>
                        <TableHead className="text-mempool-text-400">Status</TableHead>
                        <TableHead className="text-mempool-text-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {timelineBlocks?.map((timelineBlock) => (
                        <TableRow key={timelineBlock.id} className="border-mempool-dark-700">
                          <TableCell className="text-cyan-400">
                            {timelineBlock.blockNumber || "N/A"}
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {timelineBlock.feeRange}
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {timelineBlock.totalBTC} BTC
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {timelineBlock.transactionCount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-mempool-text-200">
                            {timelineBlock.status}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteTimelineMutation.mutate(timelineBlock.id)}
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
