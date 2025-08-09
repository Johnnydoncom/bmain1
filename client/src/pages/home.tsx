import { Navigation } from "@/components/navigation";
import { BlockTimeline } from "@/components/block-timeline";
import { BlockSwiper } from "@/components/block-swiper";
import { BlockCard } from "@/components/block-card";
import { TransactionList } from "@/components/transaction-list";

export default function Home() {
  return (
    <div className="min-h-screen bg-mempool-dark-900 text-mempool-text-100">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <BlockTimeline />
        <BlockSwiper />
        <BlockCard />
        <TransactionList />
      </main>
    </div>
  );
}
