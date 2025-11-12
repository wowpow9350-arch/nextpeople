import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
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
import { Bell, Lock, UserX, FileText, LogOut, ChevronRight } from "lucide-react";
import { Link } from "wouter";

export default function Settings() {
  const { logout } = useAuth();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  const menuItems = [
    {
      id: "notifications",
      title: "알림설정",
      icon: Bell,
      href: "/settings/notifications",
    },
    {
      id: "password",
      title: "비밀번호 변경",
      icon: Lock,
      href: "/settings/password",
    },
    {
      id: "block",
      title: "지인 연락처 차단",
      icon: UserX,
      href: "/settings/block",
    },
    {
      id: "terms",
      title: "서비스 이용약관",
      icon: FileText,
      href: "/settings/terms",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <h1 className="text-2xl font-semibold">설정</h1>

        <Card>
          <CardContent className="p-0">
            {menuItems.map((item, index) => (
              <Link
                key={item.id}
                href={item.href}
                data-testid={`link-${item.id}`}
              >
                <div
                  className={`flex items-center justify-between p-4 hover-elevate active-elevate-2 cursor-pointer ${
                    index !== menuItems.length - 1 ? "border-b" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </Link>
            ))}

            <div
              className="flex items-center justify-between p-4 hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => setShowLogoutDialog(true)}
              data-testid="button-logout"
            >
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">로그아웃</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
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
            <AlertDialogAction onClick={handleLogout} data-testid="button-confirm-logout">
              로그아웃
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
