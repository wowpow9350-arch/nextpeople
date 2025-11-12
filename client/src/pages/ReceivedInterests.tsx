import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Heart, Eye, Clock, User } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Interest, type SenderPreview } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { useState } from "react";

interface InterestWithSender extends Interest {
  sender: Partial<SenderPreview>;
}

export default function ReceivedInterests() {
  const { toast } = useToast();
  const [confirmViewOpen, setConfirmViewOpen] = useState(false);
  const [pendingInterestId, setPendingInterestId] = useState<string | null>(null);

  const { data: interests, isLoading } = useQuery<InterestWithSender[]>({
    queryKey: ["/api/interests/received"],
  });

  const viewMutation = useMutation({
    mutationFn: async (interestId: string) => {
      return await apiRequest("POST", `/api/interests/${interestId}/view`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/interests/received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/bonus"] });
      toast({
        title: "카드 열람 완료",
        description: "호감을 보낸 사람의 정보를 확인할 수 있습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "열람 실패",
        description: error.message || "카드를 열람할 수 없습니다. bonus를 확인해주세요.",
        variant: "destructive",
      });
    },
  });

  const handleViewCard = (interestId: string) => {
    setPendingInterestId(interestId);
    setConfirmViewOpen(true);
  };

  const handleConfirmView = () => {
    setConfirmViewOpen(false);
    if (pendingInterestId) {
      viewMutation.mutate(pendingInterestId);
      setPendingInterestId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">받은 호감</h1>
          <p className="text-sm text-muted-foreground">
            호감 카드는 1 bonus로 열람할 수 있습니다. 24시간 내 열람하지 않으면 보낸 사람에게 자동 환불됩니다.
          </p>
        </div>

        {!interests || interests.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">아직 받은 호감이 없습니다</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {interests.map((interest) => (
              <Card key={interest.id} className="hover-elevate" data-testid={`card-interest-${interest.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-primary" />
                      <span className="font-semibold">
                        {interest.viewedAt ? "열람한 호감" : "새로운 호감"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {interest.createdAt && formatDistanceToNow(new Date(interest.createdAt), {
                        addSuffix: true,
                        locale: ko,
                      })}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {!interest.viewedAt ? (
                    <div className="relative">
                      <div className="filter blur-lg select-none pointer-events-none">
                        <div className="flex items-center gap-4 p-4">
                          <Avatar className="w-16 h-16">
                            <AvatarImage src={interest.sender.photos?.[0]} />
                            <AvatarFallback>{interest.sender.name?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold text-lg">{interest.sender.name || '???'}</div>
                            <div className="text-sm text-muted-foreground">
                              {interest.sender.height || "??"}cm
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
                        <Eye className="w-8 h-8 mb-2 text-primary" />
                        <p className="text-sm font-semibold mb-3">1 bonus로 카드 열람</p>
                        <Button
                          onClick={() => handleViewCard(interest.id)}
                          disabled={viewMutation.isPending}
                          data-testid={`button-view-${interest.id}`}
                        >
                          {viewMutation.isPending ? "처리 중..." : "열람하기"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-4 mb-3">
                        <Avatar className="w-16 h-16" data-testid={`avatar-sender-${interest.id}`}>
                          <AvatarImage src={interest.sender.photos?.[0]} />
                          <AvatarFallback>{interest.sender.name?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-lg" data-testid={`text-sender-name-${interest.id}`}>
                              {interest.sender.nickname || interest.sender.name || '???'}
                            </div>
                            {interest.viewedAt && (
                              <Badge variant="secondary">열람 완료</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {interest.sender.job || "직업 미공개"} · {interest.sender.height || "??"}cm
                          </div>
                          {interest.sender.bio && (
                            <p className="text-sm mt-2">{interest.sender.bio}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        asChild
                        data-testid={`button-view-profile-${interest.id}`}
                      >
                        <Link href={`/profile/${interest.sender.id}?from=interest&interestId=${interest.id}`}>
                          <User className="w-4 h-4 mr-2" />
                          프로필 보기
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={confirmViewOpen} onOpenChange={setConfirmViewOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>호감 카드 열람</AlertDialogTitle>
            <AlertDialogDescription>
              호감 카드를 열람하시겠습니까?<br />
              <span className="font-semibold text-primary">1 bonus</span>가 사용됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-view">아니요</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmView} data-testid="button-confirm-view">네</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
