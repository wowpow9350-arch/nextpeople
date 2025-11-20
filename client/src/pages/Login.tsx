import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Heart } from "lucide-react";
import { SiGoogle, SiApple } from "react-icons/si";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast({
        title: "로그인 성공",
        description: "환영합니다!",
      });
    } catch (error: any) {
      toast({
        title: "로그인 실패",
        description: error.message || "이메일 또는 비밀번호를 확인해주세요",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipToMain = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    localStorage.setItem("tempUserId", "temp-user-id");
    setLocation("/matching");
  };

  const handleSocialLogin = () => {
    // Redirect to Replit Auth login
    window.location.href = "/api/login";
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
          <div className="space-y-6">
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 gap-3"
                onClick={handleSocialLogin}
                data-testid="button-google-login"
              >
                <SiGoogle className="w-5 h-5" />
                Google로 계속하기
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 gap-3"
                onClick={handleSocialLogin}
                data-testid="button-apple-login"
              >
                <SiApple className="w-5 h-5" />
                Apple로 계속하기
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  또는
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                  data-testid="input-email"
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

            <Button 
              type="submit" 
              className="w-full h-12" 
              data-testid="button-login"
              disabled={isLoading || !email || !password}
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <Button
                variant="outline"
                className="w-full h-10"
                data-testid="link-register"
                asChild
              >
                <Link href="/register">회원가입</Link>
              </Button>
              <Button
                variant="outline"
                className="w-full h-10"
                data-testid="link-recovery"
                asChild
              >
                <Link href="/account-recovery">아이디/비밀번호 찾기</Link>
              </Button>
            </div>

            <div className="pt-4 border-t">
              <Button
                type="button"
                variant="secondary"
                className="w-full h-10 cursor-pointer"
                onClick={handleSkipToMain}
                onTouchEnd={handleSkipToMain}
                data-testid="button-skip-to-main"
                style={{ WebkitTapHighlightColor: 'rgba(0,0,0,0.1)' }}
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
