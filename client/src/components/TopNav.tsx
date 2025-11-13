import { useState } from "react";
import { Link, useLocation } from "wouter";
import { PenSquare, ShoppingBag, Bell, User, FileText, Info, HelpCircle, Settings, LogOut, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";

export default function TopNav() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const { data: unreadCount } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  const { data: unreadInterestsCount } = useQuery<{ count: number }>({
    queryKey: ["/api/interests/received/unread-count"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  return (
    <header className="bg-background border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link 
            href="/matching" 
            className={`text-lg font-semibold hover-elevate px-2 py-1 rounded-md ${location === "/matching" ? "text-primary" : ""}`}
            data-testid="link-today"
          >
            Today
          </Link>
          <span className="text-muted-foreground">|</span>
          <Link 
            href="/liked" 
            className={`text-lg font-semibold hover-elevate px-2 py-1 rounded-md ${location === "/liked" ? "text-primary" : ""}`}
            data-testid="link-liked"
          >
            Like
          </Link>
        </div>

        <nav className="flex items-center gap-1">
          <Link 
            href="/posts/free/new" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-create-post"
          >
            <PenSquare className="w-5 h-5" />
          </Link>

          <Link 
            href="/shop" 
            className="p-2 rounded-md hover-elevate active-elevate-2" 
            data-testid="button-shop"
          >
            <ShoppingBag className="w-5 h-5" />
          </Link>

          <Link 
            href="/notifications" 
            className="p-2 rounded-md hover-elevate active-elevate-2 relative" 
            data-testid="button-notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount && unreadCount.count > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {unreadCount.count > 9 ? "9+" : unreadCount.count}
              </Badge>
            )}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button 
                className="p-2 rounded-md hover-elevate active-elevate-2" 
                data-testid="button-profile-menu"
              >
                <User className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>내 메뉴</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" data-testid="menu-profile">
                  <User className="w-4 h-4 mr-2" />
                  프로필
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/interests/received" data-testid="menu-interests" className="relative">
                  <Heart className="w-4 h-4 mr-2" />
                  받은 호감
                  {unreadInterestsCount && unreadInterestsCount.count > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-auto h-5 min-w-5 flex items-center justify-center px-1 text-xs"
                    >
                      {unreadInterestsCount.count > 9 ? "9+" : unreadInterestsCount.count}
                    </Badge>
                  )}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings" data-testid="menu-settings">
                  <Settings className="w-4 h-4 mr-2" />
                  설정
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/notice" data-testid="menu-notice">
                  <Bell className="w-4 h-4 mr-2" />
                  공지사항
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/matching-guide" data-testid="menu-matching-guide">
                  <Info className="w-4 h-4 mr-2" />
                  매칭 이용 안내
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/lounge-guide" data-testid="menu-lounge-guide">
                  <FileText className="w-4 h-4 mr-2" />
                  라운지 이용 안내
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/inquiry" data-testid="menu-inquiry">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  문의하기
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => setShowLogoutDialog(true)}
                data-testid="menu-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>로그아웃</AlertDialogTitle>
            <AlertDialogDescription>
              로그아웃 하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-logout">취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={logout}
              data-testid="button-confirm-logout"
            >
              로그아웃
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
