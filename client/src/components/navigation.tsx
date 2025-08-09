import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Bitcoin, ShieldQuestion, LogOut } from "lucide-react";

export function Navigation() {
  const { isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const handleAdminClick = () => {
    if (isAuthenticated) {
      setLocation("/admin/dashboard");
    } else {
      setLocation("/admin/login");
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <nav className="bg-mempool-dark-800 border-b border-mempool-dark-600 px-4 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2">
            <Bitcoin className="text-mempool-bitcoin text-2xl" />
            <span className="text-xl font-bold text-white">mempool</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-mempool-text-300 hover:text-white transition-colors">
              Blocks
            </Link>
            <a href="#" className="text-mempool-text-300 hover:text-white transition-colors">
              Mempool
            </a>
            <a href="#" className="text-mempool-text-300 hover:text-white transition-colors">
              Graphs
            </a>
            <a href="#" className="text-mempool-text-300 hover:text-white transition-colors">
              Address
            </a>
            <a href="#" className="text-mempool-text-300 hover:text-white transition-colors">
              Mining
            </a>
            <a href="#" className="text-mempool-text-300 hover:text-white transition-colors">
              Lightning
            </a>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button
            onClick={handleAdminClick}
            className="bg-mempool-bitcoin hover:bg-mempool-bitcoin-hover text-white"
          >
            <ShieldQuestion className="mr-2 h-4 w-4" />
            {isAuthenticated ? "Dashboard" : "Admin"}
          </Button>
          
          {isAuthenticated && (
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
