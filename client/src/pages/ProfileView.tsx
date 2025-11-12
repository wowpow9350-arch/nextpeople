import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useSearch, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Heart, X, MessageCircle, User as UserIcon } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type User } from "@shared/schema";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useState } from "react";

type PublicProfile = Omit<User, "password" | "username" | "phone" | "bonus">;

export default function ProfileView() {
  const { userId } = useParams();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showLikeDialog, setShowLikeDialog] = useState(false);

  const params = new URLSearchParams(searchString);
  const from = params.get("from");
  const interestId = params.get("interestId");
  
  const showInterestActions = from === "interest" && interestId;

  const { data: user, isLoading } = useQuery<PublicProfile>({
    queryKey: ["/api/profile", userId],
    queryFn: async () => {
      const response = await fetch(`/api/profile/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch profile");
      return response.json();
    },
    enabled: !!userId,
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/interests/respond`, {
        interestId,
        action: "accept",
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/interests/received"] });
      toast({
        title: "매칭 성공!",
        description: "대화를 시작할 수 있습니다.",
      });
      if (data.conversationId) {
        setLocation(`/chat/${data.conversationId}`);
      }
    },
    onError: () => {
      toast({
        title: "오류",
        description: "응답 처리에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const passMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/interests/respond`, {
        interestId,
        action: "reject",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/interests/received"] });
      toast({
        title: "응답 완료",
        description: "호감 요청을 거절했습니다.",
      });
      setLocation("/interests");
    },
    onError: () => {
      toast({
        title: "오류",
        description: "응답 처리에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleLike = () => {
    setShowLikeDialog(true);
  };

  const handleConfirmLike = () => {
    setShowLikeDialog(false);
    likeMutation.mutate();
  };

  const handlePass = () => {
    passMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <UserIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">사용자를 찾을 수 없습니다</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user.photos?.[0]} />
                <AvatarFallback className="text-2xl">
                  {user.name?.[0] || '?'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl">{user.nickname || user.name}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">{user.gender === "male" ? "남성" : "여성"}</Badge>
                  <span className="text-sm text-muted-foreground">{user.height}cm</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {user.bio && (
              <div>
                <p className="text-sm leading-relaxed">{user.bio}</p>
              </div>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">직업</span>
                <p className="font-medium">{user.job || "-"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">학력</span>
                <p className="font-medium">{user.education || "-"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">MBTI</span>
                <p className="font-medium">{user.mbti || "-"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">종교</span>
                <p className="font-medium">{user.religion || "-"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">음주</span>
                <p className="font-medium">{user.drinking || "-"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">흡연</span>
                <p className="font-medium">{user.smoking || "-"}</p>
              </div>
            </div>

            {user.interests && user.interests.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-2">관심사</p>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.map((interest, index) => (
                      <Badge key={index} variant="outline">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {user.idealType && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">이상형</p>
                  <p className="text-sm">{user.idealType}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {showInterestActions && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handlePass}
              disabled={passMutation.isPending}
              data-testid="button-reject-interest"
            >
              <X className="w-4 h-4 mr-2" />
              {passMutation.isPending ? "처리 중..." : "관심 없어요"}
            </Button>
            <Button
              className="flex-1"
              onClick={handleLike}
              disabled={likeMutation.isPending}
              data-testid="button-accept-interest"
            >
              <Heart className="w-4 h-4 mr-2" />
              {likeMutation.isPending ? "처리 중..." : "맘에 들어요"}
            </Button>
          </div>
        )}
      </div>

      <AlertDialog open={showLikeDialog} onOpenChange={setShowLikeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>매칭하기</AlertDialogTitle>
            <AlertDialogDescription>
              {user.nickname || user.name}님과 매칭하시겠습니까?<br />
              매칭되면 대화를 시작할 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-match">취소</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLike} data-testid="button-confirm-match">
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
