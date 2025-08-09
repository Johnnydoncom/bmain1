import { useQuery } from "@tanstack/react-query";
import { type TimelineBlock } from "@shared/schema";
import { Bitcoin, Mountain } from "lucide-react";

export function BlockTimeline() {
  const { data: timelineBlocks, isLoading } = useQuery<TimelineBlock[]>({
    queryKey: ["/api/timeline"],
  });

  if (isLoading) {
    return <div className="text-mempool-text-300">Loading timeline...</div>;
  }

  const getColorClass = (colorTheme: string) => {
    switch (colorTheme) {
      case "green":
        return "bg-green-600";
      case "yellow":
        return "bg-yellow-600";
      case "orange":
        return "bg-orange-600";
      case "purple":
        return "bg-purple-600";
      default:
        return "bg-mempool-dark-600";
    }
  };

  const getTextColorClass = (colorTheme: string) => {
    switch (colorTheme) {
      case "green":
        return "text-green-100";
      case "yellow":
        return "text-yellow-100";
      case "orange":
        return "text-orange-100";
      case "purple":
        return "text-purple-100";
      default:
        return "text-mempool-text-300";
    }
  };

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold mb-4 text-white">Recent Blocks</h2>
      <div className="relative">
        <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-mempool-dark-600">
          {timelineBlocks?.map((block, index) => (
            <div
              key={block.id}
              className={`flex-shrink-0 rounded-lg p-4 min-w-[200px] relative ${getColorClass(block.colorTheme)} ${
                block.status === "current" ? "border-2 border-white" : ""
              }`}
            >
              {block.status === "current" && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 h-8 w-0.5 bg-white"></div>
              )}
              
              <div className="text-center">
                <div className={`text-xs mb-1 ${getTextColorClass(block.colorTheme)}`}>
                  {block.blockNumber || block.feeRange}
                </div>
                <div className="text-lg font-bold text-white">
                  {block.totalBTC} BTC
                </div>
                <div className={`text-xs ${getTextColorClass(block.colorTheme)}`}>
                  {block.transactionCount.toLocaleString()} transactions
                </div>
                <div className={`text-xs mt-2 ${getTextColorClass(block.colorTheme)}`}>
                  {block.timeIndicator}
                </div>
              </div>
              
              {block.miningPool && (
                <div className="flex items-center justify-center mt-2">
                  {block.miningPool === "Foundry USA" ? (
                    <Bitcoin className="text-mempool-bitcoin text-xs mr-1" />
                  ) : (
                    <Mountain className="text-green-400 text-xs mr-1" />
                  )}
                  <span className={`text-xs ${getTextColorClass(block.colorTheme)}`}>
                    {block.miningPool}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
