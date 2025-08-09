import { useQuery } from "@tanstack/react-query";
import { type Transaction, type Block } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export function TransactionList() {
  const { data: blocks } = useQuery<Block[]>({
    queryKey: ["/api/blocks"],
  });

  const currentBlock = blocks?.[0];

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    queryFn: () => 
      fetch(`/api/transactions${currentBlock ? `?blockId=${currentBlock.id}` : ''}`).then(res => res.json()),
    enabled: !!currentBlock,
  });

  if (isLoading) {
    return <div className="text-mempool-text-300">Loading transactions...</div>;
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

  const formatAddress = (address: string, maxLength = 35) => {
    if (address.length <= maxLength) return address;
    return `${address.slice(0, maxLength)}...`;
  };

  const renderTransaction = (tx: Transaction) => {
    const isMultisig = tx.type === "multisig" || tx.isMultisig;
    const isCoinbase = tx.type === "coinbase";

    return (
      <div key={tx.id} className="bg-mempool-dark-800 rounded-xl border border-mempool-dark-600 p-6">
        <div className="flex justify-between items-start mb-4">
          <Link href={`/tx/${tx.txHash}`} className="text-cyan-400 font-mono text-sm hover:underline cursor-pointer">
            {tx.txHash}
          </Link>
          <span className="text-mempool-text-400 text-sm">{formatTimestamp(tx.timestamp)}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isCoinbase ? 'bg-gray-500' : 'bg-red-500'}`}></div>
              {isCoinbase ? (
                <span className="text-mempool-text-400 text-sm">Coinbase (Newly Generated Coins)</span>
              ) : (
                <span className="text-mempool-text-100 font-mono text-sm">
                  {formatAddress(tx.inputs?.[0] || "Unknown")}
                </span>
              )}
              {!isCoinbase && (
                <span className="text-mempool-text-100">{tx.amount} BTC</span>
              )}
            </div>
            
            {isCoinbase && (
              <div className="text-xs text-mempool-text-500 font-mono">
                NFoundry USA Pool #drpggdlmmnOQllSmmmgtu7ru!
              </div>
            )}
            
            {isMultisig && (
              <Badge className="bg-orange-500 text-white text-xs">
                Multisig {tx.multisigType}
              </Badge>
            )}
          </div>
          
          <div className="text-right">
            <div className="space-y-1">
              {tx.outputs?.map((output, index) => (
                <div key={index} className="flex items-center justify-end space-x-2">
                  <span className="text-cyan-400 font-mono text-sm">
                    {formatAddress(output)}
                  </span>
                  <span className="text-white">
                    {isCoinbase && index === 0 ? tx.amount : '0.00000000'} BTC
                  </span>
                  <div className={`w-2 h-2 rounded-full ${isCoinbase && index > 0 ? 'bg-gray-500' : 'bg-green-500'}`}></div>
                </div>
              ))}
              
              {isCoinbase && (
                <div className="flex items-center justify-end space-x-2 text-sm">
                  <span className="text-mempool-text-500">OP_RETURN</span>
                  <span className="text-mempool-text-500 font-mono">!≥≥░mo≥iTjXMe|r</span>
                  <span className="text-white">0.00000000 BTC</span>
                  <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                </div>
              )}
            </div>
            
            {!isCoinbase && tx.fee && (
              <div className="flex items-center space-x-2 text-sm text-mempool-text-500 mt-2">
                <span>{tx.fee} sat/vB – 67,200 sats</span>
                <span className="text-green-400">$78.46</span>
              </div>
            )}
            
            <div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium mt-2">
              {tx.amount} BTC
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">
          {transactions?.length || 0} transactions
        </h2>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">«</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">‹</Button>
            <Button size="sm" className="bg-blue-600 text-white">1</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">2</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">3</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">4</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">5</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">›</Button>
            <Button variant="ghost" size="sm" className="text-mempool-text-400 hover:text-white">»</Button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {transactions?.map(renderTransaction)}
      </div>
    </section>
  );
}
