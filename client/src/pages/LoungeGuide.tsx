import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function LoungeGuide() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold">라운지 이용 안내</h1>
        </div>

        <Card data-testid="card-lounge-guide">
          <CardHeader>
            <CardTitle>라운지란?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">커뮤니티 공간</h3>
              <p className="text-muted-foreground">
                라운지는 사용자들이 자유롭게 소통할 수 있는 공간입니다.
                관심사, 일상, 고민 등을 나누며 새로운 친구를 만들어보세요.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">게시판</h3>
              <p className="text-muted-foreground">
                다양한 주제의 게시판에서 글을 작성하고 댓글로 소통할 수 있습니다.
                좋아요와 댓글로 공감을 표현해보세요.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">스토리</h3>
              <p className="text-muted-foreground">
                24시간 동안 공개되는 짧은 순간들을 공유하세요.
                일상의 소소한 행복을 다른 사람들과 나눌 수 있습니다.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">예절 지키기</h3>
              <p className="text-muted-foreground">
                서로 존중하는 마음으로 소통해주세요.
                부적절한 콘텐츠는 신고를 통해 관리됩니다.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
