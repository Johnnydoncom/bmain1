import { useQuery } from "@tanstack/react-query";
import { type TimelineBlock } from "@shared/schema";
import { Bitcoin, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function BlockSwiper() {
  const { data: timelineBlocks, isLoading } = useQuery<TimelineBlock[]>({
    queryKey: ["/api/timeline"],
  });

  if (isLoading) {
    return <div className="text-mempool-text-300">Loading blocks...</div>;
  }

  const getColorClass = (colorTheme: string) => {
    switch (colorTheme) {
      case "green":
        return "bg-green-600";
      case "yellow":
        return "bg-yellow-500";
      case "orange":
        return "bg-orange-500";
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

  // Split blocks into left and right sections
  const leftBlocks = timelineBlocks?.filter(block => block.sortOrder <= 4) || [];
  const rightBlocks = timelineBlocks?.filter(block => block.sortOrder > 4) || [];

  return (
    <section className="mb-8">
      <div className="flex items-center justify-center mb-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="text-white hover:text-mempool-bitcoin">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="h-8 w-px bg-white"></div>
          <Button variant="ghost" size="sm" className="text-white hover:text-mempool-bitcoin">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-center space-x-8">
        {/* Left Side Swiper */}
        <div className="flex items-center space-x-2">
          {leftBlocks.map((block) => (
            <div
              key={block.id}
              className={`relative rounded-lg p-4 min-w-[140px] text-center ${getColorClass(block.colorTheme)}`}
            >
              <div className={`text-xs mb-1 ${getTextColorClass(block.colorTheme)}`}>
                {block.feeRange}
              </div>
              <div className={`text-xs mb-1 ${getTextColorClass(block.colorTheme)}`}>
                1.01 - 2.25 sat/vB
              </div>
              <div className="text-lg font-bold text-white mb-1">
                {block.totalBTC} BTC
              </div>
              <div className={`text-xs ${getTextColorClass(block.colorTheme)}`}>
                {block.transactionCount.toLocaleString()} transactions
              </div>
              <div className={`text-xs mt-2 ${getTextColorClass(block.colorTheme)}`}>
                {block.timeIndicator}
              </div>
            </div>
          ))}
        </div>

        {/* Center Divider with Block Numbers */}
        <div className="flex flex-col items-center space-y-2">
          <div className="flex space-x-4 text-cyan-400 font-bold text-lg">
            <span>909262</span>
            <span>909261</span>
            <span>909260</span>
            <span>909259</span>
          </div>
          <div className="h-8 w-px bg-white"></div>
        </div>

        {/* Right Side Swiper */}
        <div className="flex items-center space-x-2">
          {rightBlocks.map((block) => (
            <div
              key={block.id}
              className={`relative rounded-lg p-4 min-w-[140px] text-center ${getColorClass(block.colorTheme)}`}
            >
              <div className={`text-xs mb-1 ${getTextColorClass(block.colorTheme)}`}>
                {block.feeRange}
              </div>
              <div className={`text-xs mb-1 ${getTextColorClass(block.colorTheme)}`}>
                2.61 - 174 sat/vB
              </div>
              <div className="text-lg font-bold text-white mb-1">
                {block.totalBTC} BTC
              </div>
              <div className={`text-xs ${getTextColorClass(block.colorTheme)}`}>
                {block.transactionCount.toLocaleString()} transactions
              </div>
              <div className={`text-xs mt-2 ${getTextColorClass(block.colorTheme)}`}>
                {block.timeIndicator}
              </div>
              
              {block.miningPool && (
                <div className="flex items-center justify-center mt-2 space-x-1">
                  {block.miningPool === "Foundry USA" ? (
                    <Bitcoin className="text-mempool-bitcoin text-xs" />
                  ) : (
                    <Mountain className="text-green-400 text-xs" />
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