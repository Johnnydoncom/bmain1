import { useQuery } from "@tanstack/react-query";
import { type Block } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ChevronRight, Bitcoin } from "lucide-react";

export function BlockCard() {
  const { data: blocks, isLoading } = useQuery<Block[]>({
    queryKey: ["/api/blocks"],
  });

  if (isLoading) {
    return <div className="text-mempool-text-300">Loading block...</div>;
  }

  const currentBlock = blocks?.[0]; // Get the latest block

  if (!currentBlock) {
    return <div className="text-mempool-text-300">No blocks found</div>;
  }

  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getTimeDifference = (timestamp: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - new Date(timestamp).getTime()) / 1000 / 60);
    return `(${diff} minutes ago)`;
  };

  return (
    <section className="mb-8">
      <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-white">Block</h1>
            <span className="text-2xl font-bold text-cyan-400">{currentBlock.blockNumber}</span>
            <ChevronRight className="text-mempool-text-400" />
          </div>
          <div className="flex space-x-2">
            <Button className="bg-cyan-500 hover:bg-cyan-600 text-white">
              Audit
            </Button>
            <Button variant="secondary" className="bg-mempool-dark-600 hover:bg-mempool-dark-500 text-white">
              Details
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Hash</span>
              <span className="text-cyan-400 font-mono text-sm">{currentBlock.hash}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Timestamp</span>
              <span className="text-mempool-text-100">
                {formatTimestamp(currentBlock.timestamp)}{" "}
                <span className="text-mempool-text-500 text-sm">
                  {getTimeDifference(currentBlock.timestamp)}
                </span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Size</span>
              <span className="text-mempool-text-100">
                {currentBlock.size} <span className="text-mempool-text-500">MB</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Weight</span>
              <span className="text-mempool-text-100">
                {currentBlock.weight} <span className="text-mempool-text-500">MWU</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Health</span>
              <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-medium">
                {currentBlock.health}%
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Fee span</span>
              <span className="text-mempool-text-100">
                {currentBlock.feeSpanMin} - {currentBlock.feeSpanMax}{" "}
                <span className="text-mempool-text-500">sat/vB</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Median fee</span>
              <span className="text-mempool-text-100">
                ~{currentBlock.medianFee} <span className="text-mempool-text-500">sat/vB</span>{" "}
                <span className="text-green-400">$0.71</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Total fees</span>
              <span className="text-mempool-text-100">
                {currentBlock.totalFees} <span className="text-mempool-text-500">BTC</span>{" "}
                <span className="text-green-400">$5,417</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Subsidy + fees</span>
              <span className="text-mempool-text-100">
                {(parseFloat(currentBlock.subsidy) + parseFloat(currentBlock.totalFees)).toFixed(3)}{" "}
                <span className="text-mempool-text-500">BTC</span>{" "}
                <span className="text-green-400">$370,033</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mempool-text-400">Miner</span>
              <div className="flex items-center">
                <Bitcoin className="text-mempool-bitcoin text-sm mr-2" />
                <span className="text-mempool-text-100">{currentBlock.miner}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
