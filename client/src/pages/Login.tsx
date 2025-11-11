import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Heart } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Login attempt:", { username, password, rememberMe });
  };

  const handleSkipToMain = () => {
    localStorage.setItem("tempUserId", "temp-user-id");
    setLocation("/matching");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary" fill="currentColor" />
            </div>
          </div>
          <div>
            <CardTitle className="text-3xl font-semibold">환영합니다</CardTitle>
            <CardDescription className="text-base mt-2">
              특별한 인연을 만나보세요
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">아이디</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="아이디를 입력하세요"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12"
                  data-testid="input-username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12"
                  data-testid="input-password"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  data-testid="checkbox-remember"
                />
                <label
                  htmlFor="remember"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  로그인 상태 유지
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full h-12" data-testid="button-login">
              로그인
            </Button>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <Link href="/register">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10"
                  data-testid="link-register"
                >
                  회원가입
                </Button>
              </Link>
              <Link href="/account-recovery">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10"
                  data-testid="link-recovery"
                >
                  아이디/비밀번호 찾기
                </Button>
              </Link>
            </div>

            <div className="pt-4 border-t">
              <Button
                type="button"
                variant="secondary"
                className="w-full h-10"
                onClick={handleSkipToMain}
                data-testid="button-skip-to-main"
              >
                데모로 매칭 페이지 보기
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
