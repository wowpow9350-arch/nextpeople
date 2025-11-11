import { Link, useLocation } from "wouter";
import { Heart, MessageCircle } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    {
      path: "/matching",
      label: "매칭",
      icon: Heart,
      testId: "nav-matching",
    },
    {
      path: "/conversations",
      label: "대화",
      icon: MessageCircle,
      testId: "nav-conversations",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t z-50">
      <div className="max-w-4xl mx-auto flex">
        {navItems.map((item) => {
          const isActive =
            location === item.path ||
            (item.path === "/conversations" && location.startsWith("/chat"));
          const Icon = item.icon;

          return (
            <Link key={item.path} href={item.path}>
              <a
                className={`flex-1 flex flex-col items-center justify-center py-3 px-4 hover-elevate ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={item.testId}
              >
                <Icon className={`w-6 h-6 ${isActive ? "fill-current" : ""}`} />
                <span className="text-xs mt-1 font-medium">{item.label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
