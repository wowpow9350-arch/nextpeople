import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, Heart, PartyPopper } from "lucide-react";
import ProgressIndicator from "@/components/ProgressIndicator";
import GenderSelector from "@/components/GenderSelector";
import PhoneVerification from "@/components/PhoneVerification";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState("");
  
  const [birthYear, setBirthYear] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const years = Array.from({ length: 50 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, "0"));

  const registerMutation = useMutation({
    mutationFn: async () => {
      const birthDate = `${birthYear}-${birthMonth}-${birthDay}`;
      return apiRequest("POST", "/api/auth/register", {
        name,
        nickname,
        gender,
        birthDate,
        username,
        password,
        phone,
      });
    },
    onSuccess: (data: any) => {
      console.log("Registration successful:", data);
      localStorage.setItem("tempUserId", data.userId);
      setStep(5);
    },
    onError: (error: any) => {
      console.error("Registration error:", error);
      toast({
        title: "회원가입 실패",
        description: error.message || "다시 시도해주세요",
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (step === 4 && isVerified) {
      registerMutation.mutate();
    } else {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    setLocation("/profile-setup");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-4 mb-4">
            {step > 1 && step < 6 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="h-10 w-10"
                data-testid="button-back"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            )}
            <div className="flex-1">
              <CardTitle className="text-2xl font-semibold">
                {step === 1 && "기본 정보"}
                {step === 2 && "생년월일"}
                {step === 3 && "계정 만들기"}
                {step === 4 && "휴대폰 인증"}
                {step === 5 && "가입 완료!"}
              </CardTitle>
            </div>
          </div>
          {step < 5 && <ProgressIndicator totalSteps={5} currentStep={step} />}
        </CardHeader>
        
        <CardContent>
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">이름</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="이름을 입력하세요"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12"
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nickname">별명</Label>
                <Input
                  id="nickname"
                  type="text"
                  placeholder="별명을 입력하세요"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="h-12"
                  data-testid="input-nickname"
                />
                <p className="text-xs text-muted-foreground">
                  매칭에서 표시될 이름입니다
                </p>
              </div>

              <div className="space-y-2">
                <Label>성별</Label>
                <GenderSelector value={gender} onChange={setGender} />
              </div>

              <Button
                onClick={handleNext}
                disabled={!name || !nickname || !gender}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>생년월일</Label>
                <div className="grid grid-cols-3 gap-3">
                  <Select value={birthYear} onValueChange={setBirthYear}>
                    <SelectTrigger className="h-12" data-testid="select-year">
                      <SelectValue placeholder="년" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={birthMonth} onValueChange={setBirthMonth}>
                    <SelectTrigger className="h-12" data-testid="select-month">
                      <SelectValue placeholder="월" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month) => (
                        <SelectItem key={month} value={month}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={birthDay} onValueChange={setBirthDay}>
                    <SelectTrigger className="h-12" data-testid="select-day">
                      <SelectValue placeholder="일" />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map((day) => (
                        <SelectItem key={day} value={day}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  만 18세 이상만 가입이 가능합니다
                </p>
              </div>

              <Button
                onClick={handleNext}
                disabled={!birthYear || !birthMonth || !birthDay}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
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
                <p className="text-xs text-muted-foreground">
                  영문, 숫자 조합 4-12자
                </p>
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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">비밀번호 확인</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="비밀번호를 다시 입력하세요"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12"
                  data-testid="input-confirm-password"
                />
              </div>

              <div className="space-y-1 text-xs text-muted-foreground">
                <p>비밀번호 요구사항:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>8자 이상</li>
                  <li>영문, 숫자 조합</li>
                  <li>특수문자 포함 권장</li>
                </ul>
              </div>

              <Button
                onClick={handleNext}
                disabled={!username || !password || password !== confirmPassword}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <PhoneVerification
                phone={phone}
                onPhoneChange={setPhone}
                verificationCode={verificationCode}
                onVerificationCodeChange={setVerificationCode}
                onSendCode={() => {
                  console.log("Sending verification code to:", phone);
                  setIsCodeSent(true);
                }}
                onVerify={() => {
                  console.log("Verifying code:", verificationCode);
                  setIsVerified(true);
                }}
                isCodeSent={isCodeSent}
                isVerified={isVerified}
              />

              <Button
                onClick={handleNext}
                disabled={!isVerified || registerMutation.isPending}
                className="w-full h-12"
                data-testid="button-next"
              >
                {registerMutation.isPending ? "가입 중..." : "다음"}
              </Button>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6 text-center py-8">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <PartyPopper className="w-10 h-10 text-primary" />
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-2">가입이 완료되었습니다!</h3>
                <p className="text-muted-foreground">
                  {name}님, 환영합니다.<br />
                  지금 바로 특별한 인연을 만나보세요.
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleComplete}
                  className="w-full h-12"
                  data-testid="button-start"
                >
                  시작하기
                </Button>
                <Link href="/">
                  <Button
                    variant="outline"
                    className="w-full h-10"
                    data-testid="link-login"
                  >
                    로그인하기
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
