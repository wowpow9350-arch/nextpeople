import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import GenderSelector from "@/components/GenderSelector";
import EmailVerification from "@/components/EmailVerification";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState("");
  
  const [birthYear, setBirthYear] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleSendEmailCode = () => {
    if (!email || !email.includes('@')) {
      toast({
        title: "이메일 확인",
        description: "올바른 이메일 주소를 입력해주세요",
        variant: "destructive",
      });
      return;
    }
    
    console.log("Sending verification code to email:", email);
    toast({
      title: "인증번호 전송",
      description: `${email}로 인증번호를 전송했습니다`,
    });
    setIsCodeSent(true);
  };

  const handleVerifyEmailCode = () => {
    console.log("Verifying code:", verificationCode);
    toast({
      title: "인증 완료",
      description: "이메일 인증이 완료되었습니다",
    });
    setIsVerified(true);
  };

  const years = Array.from({ length: 50 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, "0"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isVerified) {
      toast({
        title: "이메일 인증 필요",
        description: "이메일 인증을 완료해주세요",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const birthDate = `${birthYear}-${birthMonth}-${birthDay}`;
      await register({
        name,
        nickname,
        gender,
        birthDate,
        username: email,
        password,
        phone: email,
      });
      toast({
        title: "회원가입 성공",
        description: "프로필을 완성해주세요!",
      });
      setLocation("/profile-setup");
    } catch (error: any) {
      toast({
        title: "회원가입 실패",
        description: error.message || "다시 시도해주세요",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = 
    name && 
    nickname && 
    gender && 
    birthYear && 
    birthMonth && 
    birthDay && 
    email && 
    email.includes('@') && 
    password && 
    password === confirmPassword && 
    isVerified;

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <div className="sticky top-0 bg-background border-b z-10">
        <div className="flex items-center justify-between px-4 h-14">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            data-testid="button-back"
            className="text-muted-foreground"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            뒤로
          </Button>
          <h1 className="text-base font-medium">회원가입</h1>
          <div className="w-16"></div>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 space-y-8 pb-24">
        {/* 1. 기본 정보 */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">기본 정보</h2>
          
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
        </div>

        <Separator />

        {/* 2. 생년월일 */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">생년월일</h2>
          
          <div className="space-y-2">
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
            <p className="text-xs text-muted-foreground">
              만 18세 이상만 가입이 가능합니다
            </p>
          </div>
        </div>

        <Separator />

        {/* 3. 계정 만들기 */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">계정 만들기</h2>
          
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
            <p className="text-xs text-muted-foreground">
              로그인 시 사용할 이메일 주소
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
        </div>

        <Separator />

        {/* 4. 이메일 인증 */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">이메일 인증</h2>
          <p className="text-sm text-muted-foreground">
            위에서 입력한 이메일로 인증번호가 전송됩니다
          </p>
          
          <EmailVerification
            email={email}
            verificationCode={verificationCode}
            onVerificationCodeChange={setVerificationCode}
            onSendCode={handleSendEmailCode}
            onVerify={handleVerifyEmailCode}
            isCodeSent={isCodeSent}
            isVerified={isVerified}
          />
        </div>

        {/* 제출 버튼 */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t">
          <div className="max-w-md mx-auto">
            <Button
              type="submit"
              disabled={!isFormValid || isLoading}
              className="w-full h-12"
              data-testid="button-submit"
            >
              {isLoading ? "가입 중..." : "회원가입"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
