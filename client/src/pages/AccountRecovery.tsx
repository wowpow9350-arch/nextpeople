import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft } from "lucide-react";
import PhoneVerification from "@/components/PhoneVerification";

export default function AccountRecovery() {
  const [activeTab, setActiveTab] = useState("username");
  
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [recoveredUsername, setRecoveredUsername] = useState("");
  
  const [resetPhone, setResetPhone] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [isResetCodeSent, setIsResetCodeSent] = useState(false);
  const [isResetVerified, setIsResetVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleFindUsername = () => {
    console.log("Finding username for phone:", phone);
    setRecoveredUsername("user123");
  };

  const handleResetPassword = () => {
    console.log("Resetting password");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-4 mb-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              data-testid="button-back"
              asChild
            >
              <Link href="/">
                <ChevronLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <CardTitle className="text-2xl font-semibold">계정 찾기</CardTitle>
              <CardDescription>휴대폰 인증으로 계정을 찾아보세요</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="username" data-testid="tab-username">
                아이디 찾기
              </TabsTrigger>
              <TabsTrigger value="password" data-testid="tab-password">
                비밀번호 찾기
              </TabsTrigger>
            </TabsList>

            <TabsContent value="username" className="space-y-6">
              {!recoveredUsername ? (
                <>
                  <PhoneVerification
                    phone={phone}
                    onPhoneChange={setPhone}
                    verificationCode={verificationCode}
                    onVerificationCodeChange={setVerificationCode}
                    onSendCode={() => {
                      console.log("Sending code for username recovery");
                      setIsCodeSent(true);
                    }}
                    onVerify={() => {
                      console.log("Verifying code for username recovery");
                      setIsVerified(true);
                    }}
                    isCodeSent={isCodeSent}
                    isVerified={isVerified}
                  />

                  <Button
                    onClick={handleFindUsername}
                    disabled={!isVerified}
                    className="w-full h-12"
                    data-testid="button-find-username"
                  >
                    아이디 찾기
                  </Button>
                </>
              ) : (
                <div className="space-y-6 text-center py-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">회원님의 아이디는</p>
                    <p className="text-2xl font-semibold text-primary" data-testid="text-recovered-username">
                      {recoveredUsername}
                    </p>
                    <p className="text-sm text-muted-foreground">입니다</p>
                  </div>

                  <div className="space-y-3">
                    <Button 
                      className="w-full h-12" 
                      data-testid="link-login"
                      asChild
                    >
                      <Link href="/">로그인하기</Link>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setActiveTab("password");
                        setRecoveredUsername("");
                        setPhone("");
                        setVerificationCode("");
                        setIsCodeSent(false);
                        setIsVerified(false);
                      }}
                      className="w-full h-10"
                      data-testid="button-find-password"
                    >
                      비밀번호 찾기
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="password" className="space-y-6">
              {!isResetVerified ? (
                <>
                  <PhoneVerification
                    phone={resetPhone}
                    onPhoneChange={setResetPhone}
                    verificationCode={resetCode}
                    onVerificationCodeChange={setResetCode}
                    onSendCode={() => {
                      console.log("Sending code for password reset");
                      setIsResetCodeSent(true);
                    }}
                    onVerify={() => {
                      console.log("Verifying code for password reset");
                      setIsResetVerified(true);
                    }}
                    isCodeSent={isResetCodeSent}
                    isVerified={isResetVerified}
                  />
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">새 비밀번호</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        placeholder="새 비밀번호를 입력하세요"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-12"
                        data-testid="input-new-password"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmNewPassword">비밀번호 확인</Label>
                      <Input
                        id="confirmNewPassword"
                        type="password"
                        placeholder="비밀번호를 다시 입력하세요"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="h-12"
                        data-testid="input-confirm-new-password"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleResetPassword}
                    disabled={!newPassword || newPassword !== confirmNewPassword}
                    className="w-full h-12"
                    data-testid="button-reset-password"
                  >
                    비밀번호 재설정
                  </Button>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
