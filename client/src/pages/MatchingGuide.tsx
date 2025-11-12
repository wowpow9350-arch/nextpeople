import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export default function MatchingGuide() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <Info className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold">매칭 이용 안내</h1>
        </div>

        <Card data-testid="card-matching-guide">
          <CardHeader>
            <CardTitle>매칭 시스템 소개</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">하루 4번의 특별한 만남</h3>
              <p className="text-muted-foreground">
                매일 정해진 시간에 2명의 매칭 카드가 도착합니다. 
                9시, 12시, 18시, 21시에 새로운 인연을 만나보세요.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">카드 확인하기</h3>
              <p className="text-muted-foreground">
                받은 카드를 터치하면 상대방의 프로필을 확인할 수 있습니다.
                사진, 자기소개, 관심사 등을 자세히 살펴보세요.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">좋아요 & 패스</h3>
              <p className="text-muted-foreground">
                마음에 드는 상대라면 좋아요를, 그렇지 않다면 패스를 선택하세요.
                서로 좋아요를 누르면 매칭이 성사되어 대화를 시작할 수 있습니다.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">매칭 성공</h3>
              <p className="text-muted-foreground">
                매칭이 성사되면 대화방이 생성됩니다. 
                자연스럽게 대화를 시작해보세요!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
