import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TopNav() {
  const [location] = useLocation();

  return (
    <header className="bg-background border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link 
            href="/lounge" 
            className="text-lg font-semibold hover-elevate px-2 py-1 rounded-md" 
            data-testid="link-lounge"
          >
            Lounge
          </Link>
          <span className="text-muted-foreground">|</span>
          <span className="text-lg font-medium text-muted-foreground">Best</span>
        </div>

        <nav className="flex items-center gap-1">
          <Link 
            href="/search" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-search"
          >
            <Search className="w-5 h-5" />
          </Link>

          <Link 
            href="/shop" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-shop"
          >
            <ShoppingBag className="w-5 h-5" />
          </Link>

          <Link 
            href="/profile" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-notifications"
          >
            <Bell className="w-5 h-5" />
          </Link>

          <Link 
            href="/profile" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-profile"
          >
            <User className="w-5 h-5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
