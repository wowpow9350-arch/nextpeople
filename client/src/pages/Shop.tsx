import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag } from "lucide-react";

export default function Shop() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">상점</h1>
          <p className="text-muted-foreground">
            다양한 아이템을 확인해보세요
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              준비 중입니다
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              곧 다양한 아이템과 기능이 추가될 예정입니다
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
