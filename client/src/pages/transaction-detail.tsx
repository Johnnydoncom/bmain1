import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { type Transaction } from "@shared/schema";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, X } from "lucide-react";

export default function TransactionDetail() {
  const [match, params] = useRoute("/tx/:txHash");
  const txHash = params?.txHash;
  
  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });
  
  const transaction = transactions?.find(tx => tx.txHash === txHash);

  if (!transaction) {
    return (
      <div className="min-h-screen bg-mempool-dark-900 text-mempool-text-100">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-mempool-text-300">Transaction not found</div>
        </main>
      </div>
    );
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
    const diff = Math.floor((now.getTime() - new Date(timestamp).getTime()) / 1000 / 60 / 60);
    return `(${diff} hours ago)`;
  };

  const formatAddress = (address: string, maxLength = 35) => {
    if (address.length <= maxLength) return address;
    return `${address.slice(0, maxLength)}...`;
  };

  const getFeatureBadgeColor = (feature: string) => {
    switch (feature) {
      case "SegWit":
        return "bg-green-600";
      case "Taproot":
        return "bg-orange-600";
      case "RBF":
        return "bg-red-600";
      default:
        return "bg-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-mempool-dark-900 text-mempool-text-100">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">Transaction</h1>
              <span className="text-cyan-400 font-mono text-lg">{transaction.txHash}</span>
              <ExternalLink className="text-mempool-text-400 h-4 w-4" />
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-600 text-white">
                {transaction.confirmations} confirmations
              </Badge>
              <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Transaction Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Timestamp</span>
                  <span className="text-mempool-text-100">
                    {formatTimestamp(transaction.timestamp)}{" "}
                    <span className="text-mempool-text-500 text-sm">
                      {getTimeDifference(transaction.timestamp)}
                    </span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Confirmed</span>
                  <span className="text-mempool-text-100">{transaction.confirmedAfter}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Features</span>
                  <div className="flex space-x-2">
                    {transaction.features?.map((feature) => (
                      <Badge
                        key={feature}
                        className={`${getFeatureBadgeColor(feature)} text-white text-xs`}
                      >
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Audit</span>
                  <Badge className="bg-green-600 text-white text-xs">
                    {transaction.audit}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Fee</span>
                  <span className="text-mempool-text-100">
                    {transaction.fee} <span className="text-mempool-text-500">sats</span>{" "}
                    <span className="text-green-400">$1.99</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Fee rate</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-mempool-text-100">
                      {transaction.feeRate} <span className="text-mempool-text-500">sat/vB</span>
                    </span>
                    <Badge className="bg-orange-500 text-white text-xs">
                      Overpaid 4×
                    </Badge>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-mempool-text-400">Miner</span>
                  <div className="flex items-center">
                    <span className="text-mempool-bitcoin mr-2">⛏</span>
                    <span className="text-mempool-text-100">Foundry USA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inputs & Outputs */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Inputs & Outputs</h2>
            <div className="flex space-x-2">
              <Button className="bg-cyan-500 hover:bg-cyan-600 text-white">
                Show diagram
              </Button>
              <Button variant="secondary" className="bg-mempool-dark-600 hover:bg-mempool-dark-500 text-white">
                Details
              </Button>
            </div>
          </div>

          <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
            <div className="flex items-center justify-between">
              {/* Input */}
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <div>
                  <div className="text-cyan-400 font-mono text-sm">
                    {formatAddress(transaction.inputs?.[0] || "")}
                  </div>
                  <div className="text-mempool-text-100 font-mono">
                    {transaction.inputAmounts?.[0]} <span className="text-mempool-text-500">BTC</span>
                  </div>
                </div>
              </div>

              {/* Arrow */}
              <div className="flex-1 flex justify-center">
                <div className="h-px bg-mempool-dark-600 w-20"></div>
              </div>

              {/* Output */}
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-cyan-400 font-mono text-sm">
                    {formatAddress(transaction.outputs?.[0] || "")}
                  </div>
                  <div className="text-mempool-text-100 font-mono">
                    {transaction.outputAmounts?.[0]} <span className="text-mempool-text-500">BTC</span>
                  </div>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
            </div>

            {/* Output Amount Badge */}
            <div className="flex justify-end mt-4">
              <div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium">
                {transaction.outputAmounts?.[0]} BTC
              </div>
            </div>
          </div>
        </section>

        {/* Details */}
        <section>
          <h2 className="text-xl font-bold text-white mb-6">Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Size</span>
                    <span className="text-mempool-text-100">
                      {transaction.size} <span className="text-mempool-text-500">B</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Virtual size</span>
                    <span className="text-mempool-text-100">
                      {transaction.virtualSize} <span className="text-mempool-text-500">vB</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Adjusted vsize</span>
                    <span className="text-mempool-text-100">
                      {transaction.adjustedVsize} <span className="text-mempool-text-500">vB</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Weight</span>
                    <span className="text-mempool-text-100">
                      {transaction.weight} <span className="text-mempool-text-500">WU</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Version</span>
                    <span className="text-mempool-text-100">{transaction.version}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Locktime</span>
                    <span className="text-mempool-text-100">{transaction.locktime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Sigops</span>
                    <span className="text-mempool-text-100">{transaction.sigops}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mempool-text-400">Transaction hex</span>
                    <ExternalLink className="text-cyan-400 h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}