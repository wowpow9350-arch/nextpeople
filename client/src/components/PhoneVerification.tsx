import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PhoneVerificationProps {
  phone: string;
  onPhoneChange: (phone: string) => void;
  verificationCode: string;
  onVerificationCodeChange: (code: string) => void;
  onSendCode: () => void;
  onVerify: () => void;
  isCodeSent: boolean;
  isVerified: boolean;
}

export default function PhoneVerification({
  phone,
  onPhoneChange,
  verificationCode,
  onVerificationCodeChange,
  onSendCode,
  onVerify,
  isCodeSent,
  isVerified,
}: PhoneVerificationProps) {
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
        <Label htmlFor="phone">휴대폰 번호</Label>
        <div className="flex gap-2">
          <Input
            id="phone"
            type="tel"
            placeholder="010-0000-0000"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            disabled={isCodeSent}
            className="h-12"
            data-testid="input-phone"
          />
          <Button
            type="button"
            onClick={onSendCode}
            disabled={isCodeSent || !phone}
            className="h-12 whitespace-nowrap"
            data-testid="button-send-code"
          >
            {isCodeSent ? "전송됨" : "인증번호 받기"}
          </Button>
        </div>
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
          ✓ 인증이 완료되었습니다
        </div>
      )}
    </div>
  );
}
