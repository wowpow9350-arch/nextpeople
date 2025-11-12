import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, ShoppingCart } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ShopProduct } from "@shared/schema";

export default function Shop() {
  const { toast } = useToast();

  const { data: products, isLoading: productsLoading } = useQuery<ShopProduct[]>({
    queryKey: ["/api/shop/products"],
  });

  const { data: bonusData } = useQuery<{ bonus: number }>({
    queryKey: ["/api/user/bonus"],
  });

  const purchaseMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("POST", "/api/shop/purchase-demo", { productId });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/bonus"] });
      toast({
        title: "구매 완료!",
        description: `bonus가 충전되었습니다. 현재 bonus: ${data.newBonus}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "구매 실패",
        description: error.message || "구매에 실패했습니다",
        variant: "destructive",
      });
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price) + '원';
  };

  if (productsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-lg">상품 목록을 불러오는 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold">bonus 상점</h1>
            <div className="flex items-center gap-2">
              <Coins className="w-6 h-6 text-primary" />
              <div className="text-right">
                <div className="text-sm text-muted-foreground">내 bonus</div>
                <div className="text-2xl font-bold text-primary" data-testid="text-user-bonus">
                  {bonusData?.bonus || 0}
                </div>
              </div>
            </div>
          </div>
          <p className="text-muted-foreground">
            bonus를 충전하여 좋아요, 호감 표시, 메시지 전송 등의 기능을 사용하세요
          </p>
        </div>

        <div className="mb-8 p-4 bg-accent/50 rounded-lg">
          <h3 className="font-semibold mb-2">bonus 사용 안내</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• 좋아요 / 호감 보내기: 4 bonus</li>
            <li>• 메시지 보내기: 12 bonus</li>
          </ul>
        </div>

        <div className="grid gap-4">
          {products?.map((product) => (
            <Card key={product.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Coins className="w-6 h-6 text-primary" />
                      {product.bonusAmount} bonus
                    </CardTitle>
                    <CardDescription className="text-lg mt-2">
                      {formatPrice(product.price)}
                    </CardDescription>
                  </div>
                  {product.bonusAmount >= 300 && (
                    <Badge variant="default">인기</Badge>
                  )}
                </div>
              </CardHeader>
              <CardFooter>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => purchaseMutation.mutate(product.id)}
                  disabled={purchaseMutation.isPending}
                  data-testid={`button-purchase-${product.bonusAmount}`}
                >
                  {purchaseMutation.isPending ? (
                    "처리 중..."
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      구매하기 (데모)
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-4 bg-muted rounded-lg text-sm text-muted-foreground">
          <p className="font-semibold mb-2">안내사항</p>
          <ul className="space-y-1">
            <li>• 현재는 데모 버전으로 실제 결제 없이 bonus가 즉시 충전됩니다</li>
            <li>• 실제 서비스에서는 결제 시스템이 연동됩니다</li>
            <li>• bonus는 환불되지 않으니 신중하게 사용하세요</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
