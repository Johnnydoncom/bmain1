import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldQuestion } from "lucide-react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(username, password);
      toast({
        title: "Login successful",
        description: "Welcome to the admin dashboard",
      });
      setLocation("/admin/dashboard");
    } catch (error) {
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mempool-dark-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-mempool-dark-800 border-mempool-dark-600">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <ShieldQuestion className="h-12 w-12 text-mempool-bitcoin" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Admin Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-mempool-text-300">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-mempool-dark-700 border-mempool-dark-500 text-white focus:ring-mempool-bitcoin focus:border-transparent"
                required
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-mempool-text-300">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-mempool-dark-700 border-mempool-dark-500 text-white focus:ring-mempool-bitcoin focus:border-transparent"
                required
              />
            </div>
            <div className="flex space-x-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-mempool-bitcoin hover:bg-mempool-bitcoin-hover text-white"
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/")}
                className="flex-1 bg-mempool-dark-600 hover:bg-mempool-dark-500 text-white border-mempool-dark-500"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
