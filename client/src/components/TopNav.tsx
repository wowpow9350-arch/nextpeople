import { Link, useLocation } from "wouter";
import { MessageSquare, Search, ShoppingBag, User } from "lucide-react";

export default function TopNav() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/lounge") {
      return location.startsWith("/lounge") || location.startsWith("/posts");
    }
    return location === path;
  };

  return (
    <header className="bg-background border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/matching">
          <a className="text-xl font-bold text-primary" data-testid="link-home">
            ❤️ 소개팅
          </a>
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/lounge">
            <a
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 ${
                isActive("/lounge")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-lounge"
            >
              라운지
            </a>
          </Link>

          <Link href="/search">
            <a
              className={`p-2 rounded-md transition-colors hover-elevate active-elevate-2 ${
                isActive("/search")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-search"
            >
              <Search className="w-5 h-5" />
            </a>
          </Link>

          <Link href="/shop">
            <a
              className={`p-2 rounded-md transition-colors hover-elevate active-elevate-2 ${
                isActive("/shop")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-shop"
            >
              <ShoppingBag className="w-5 h-5" />
            </a>
          </Link>

          <Link href="/profile">
            <a
              className={`p-2 rounded-md transition-colors hover-elevate active-elevate-2 ${
                isActive("/profile")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-profile"
            >
              <User className="w-5 h-5" />
            </a>
          </Link>
        </nav>
      </div>
    </header>
  );
}
