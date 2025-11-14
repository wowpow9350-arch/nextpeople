import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EmailVerificationProps {
  email: string;
  verificationCode: string;
  onVerificationCodeChange: (code: string) => void;
  onSendCode: () => void;
  onVerify: () => void;
  isCodeSent: boolean;
  isVerified: boolean;
}

export default function EmailVerification({
  email,
  verificationCode,
  onVerificationCodeChange,
  onSendCode,
  onVerify,
  isCodeSent,
  isVerified,
}: EmailVerificationProps) {
  const [timeLeft, setTimeLeft] = useState(180);

  useEffect(() => {
    if (isCodeSent && !isVerified && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isCodeSent, isVerified, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>이메일 주소</Label>
          <span className="text-sm text-muted-foreground">
            {email || "이메일을 먼저 입력하세요"}
          </span>
        </div>
        <Button
          type="button"
          onClick={onSendCode}
          disabled={isCodeSent || !email || !email.includes('@')}
          className="w-full h-12"
          data-testid="button-send-email-code"
        >
          {isCodeSent ? "인증번호 전송됨" : "이메일로 인증번호 받기"}
        </Button>
        {!email.includes('@') && email && (
          <p className="text-xs text-destructive">
            올바른 이메일 주소를 입력해주세요
          </p>
        )}
      </div>

      {isCodeSent && !isVerified && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="code">인증번호</Label>
            <span className="text-sm text-muted-foreground" data-testid="text-timer">
              {formatTime(timeLeft)}
            </span>
          </div>
          <div className="flex gap-2">
            <Input
              id="code"
              type="text"
              placeholder="인증번호 6자리"
              value={verificationCode}
              onChange={(e) => onVerificationCodeChange(e.target.value)}
              maxLength={6}
              className="h-12 tracking-wider"
              data-testid="input-verification-code"
            />
            <Button
              type="button"
              onClick={onVerify}
              disabled={verificationCode.length !== 6}
              className="h-12"
              data-testid="button-verify"
            >
              확인
            </Button>
          </div>
          <button
            type="button"
            onClick={() => {
              setTimeLeft(180);
              onSendCode();
            }}
            className="text-sm text-primary hover:underline"
            data-testid="button-resend"
          >
            재전송
          </button>
        </div>
      )}

      {isVerified && (
        <div className="text-sm text-primary font-medium" data-testid="text-verified">
          ✓ 이메일 인증이 완료되었습니다
        </div>
      )}
    </div>
  );
}
