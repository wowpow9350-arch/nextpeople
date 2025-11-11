import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Sparkles } from "lucide-react";

export default function Lounge() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">라운지</h1>
          <p className="text-muted-foreground">
            자유롭게 이야기를 나누고 소통해보세요
          </p>
        </div>

        <div className="grid gap-4">
          <Link href="/posts/free">
            <Card className="hover-elevate" data-testid="card-board-free">
              <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-2">
                <CardTitle className="text-xl font-semibold">자유 게시판</CardTitle>
                <MessageSquare className="w-6 h-6 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  자유롭게 일상과 생각을 공유하는 공간입니다
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/posts/celeb">
            <Card className="hover-elevate" data-testid="card-board-celeb">
              <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-2">
                <CardTitle className="text-xl font-semibold">셀소 게시판</CardTitle>
                <Sparkles className="w-6 h-6 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  셀럽 소식과 트렌드를 공유하는 공간입니다
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
