import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Inquiry() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    toast({
      title: "문의가 접수되었습니다",
      description: "빠른 시일 내에 답변드리겠습니다.",
    });

    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <HelpCircle className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold">문의하기</h1>
        </div>

        <Card data-testid="card-inquiry-form">
          <CardHeader>
            <CardTitle>궁금한 점이 있으신가요?</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="답변받을 이메일을 입력하세요"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-inquiry-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">제목</Label>
                <Input
                  id="subject"
                  placeholder="문의 제목을 입력하세요"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  data-testid="input-inquiry-subject"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">내용</Label>
                <Textarea
                  id="message"
                  placeholder="문의 내용을 자세히 입력해주세요"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="min-h-32"
                  data-testid="textarea-inquiry-message"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" data-testid="button-submit-inquiry">
                  문의 제출
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>자주 묻는 질문</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-1">매칭은 어떻게 이루어지나요?</h3>
              <p className="text-sm text-muted-foreground">
                하루 4번 정해진 시간에 AI가 선별한 2명의 추천 매칭을 받게 됩니다.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-1">프로필 사진을 변경하고 싶어요</h3>
              <p className="text-sm text-muted-foreground">
                프로필 페이지에서 언제든지 사진과 정보를 수정할 수 있습니다.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-1">부적절한 사용자를 신고하려면?</h3>
              <p className="text-sm text-muted-foreground">
                대화방 또는 프로필에서 신고 버튼을 눌러주세요. 즉시 검토됩니다.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
