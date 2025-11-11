import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User as UserIcon } from "lucide-react";

export default function Profile() {
  const userId = "temp-user-id";

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">내 정보</h1>
          <p className="text-muted-foreground">
            프로필을 확인하고 수정할 수 있습니다
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              프로필
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  👤
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-lg">사용자</h3>
                <p className="text-sm text-muted-foreground">ID: {userId}</p>
              </div>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground">
                프로필 편집 기능이 곧 추가될 예정입니다
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
