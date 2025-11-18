import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Heart, X, Lock, Clock } from "lucide-react";
import { type User } from "@shared/schema";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { RatingModal } from "@/components/RatingModal";

interface MatchData {
  id: string;
  userId: string;
  matchedUserId: string;
  matchDate: string;
  timeSlot: number;
  revealedAt: Date | null;
  createdAt: Date | null;
  matchedUser: User | null;
  action: string | null;
  isRevealed: boolean;
}

export default function Matching() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<MatchData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [userToRate, setUserToRate] = useState<{ user: User; targetUserId: string } | null>(null);
  const [confirmLikeOpen, setConfirmLikeOpen] = useState(false);
  const [pendingLike, setPendingLike] = useState<{ targetUserId: string; matchedUser?: User } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [authLoading, user, setLocation]);

  const userId = user?.id;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const { data: matchesData, isLoading } = useQuery<{
    matches: MatchData[];
    availableSlots: number[];
  }>({
    queryKey: ["/api/matches/today"],
    enabled: !!userId,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/matches/generate", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches/today"] });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({ targetUserId, action, rating, interestType }: { 
      targetUserId: string; 
      action: string;
      rating?: number;
      interestType?: string;
    }) => {
      return apiRequest("POST", "/api/matches/action", { targetUserId, action, rating, interestType });
    },
    onSuccess: (data: any, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches/today"] });
      
      if (data.mutualMatch) {
        toast({
          title: "🎉 매칭 성공!",
          description: "서로 좋아요를 보냈습니다! 대화를 시작해보세요.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      } else {
        toast({
          title: variables.action === "like" ? "좋아요!" : "패스",
          description: variables.action === "like" ? "좋아요를 보냈습니다." : "다음 매칭을 기다려주세요.",
        });
      }
    },
    onError: () => {
      toast({
        title: "오류",
        description: "작업에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleAction = (targetUserId: string, action: "like" | "pass", matchedUser?: User) => {
    if (action === "like") {
      setPendingLike({ targetUserId, matchedUser });
      setConfirmLikeOpen(true);
    } else {
      actionMutation.mutate({ targetUserId, action });
    }
  };

  const handleConfirmLike = () => {
    setConfirmLikeOpen(false);
    if (pendingLike) {
      if (pendingLike.matchedUser) {
        setUserToRate({ user: pendingLike.matchedUser, targetUserId: pendingLike.targetUserId });
        setRatingModalOpen(true);
      } else {
        actionMutation.mutate({ targetUserId: pendingLike.targetUserId, action: "like" });
      }
      setPendingLike(null);
    }
  };

  const handleRatingSubmit = (rating: number, interestType: "direct" | "manner") => {
    if (userToRate) {
      actionMutation.mutate({
        targetUserId: userToRate.targetUserId,
        action: "like",
        rating,
        interestType,
      });
      setRatingModalOpen(false);
      setUserToRate(null);
    }
  };

  const timeSlots = [
    { hour: 11, label: "오전 11시" },
    { hour: 14, label: "오후 2시" },
    { hour: 17, label: "오후 5시" },
    { hour: 20, label: "오후 8시" },
  ];

  const currentHour = currentTime.getHours();
  const matches = matchesData?.matches || [];
  const availableSlots = matchesData?.availableSlots || [];

  const groupedMatches = timeSlots.map((slot) => ({
    ...slot,
    matches: matches.filter((m) => m.timeSlot === slot.hour),
    isUnlocked: currentHour >= slot.hour,
  }));

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (matches.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold">오늘의 매칭</h1>
          <p className="text-muted-foreground">아직 오늘의 매칭이 준비되지 않았습니다</p>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            data-testid="button-generate-matches"
          >
            {generateMutation.isPending ? "생성 중..." : "매칭 시작하기"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold">오늘의 매칭</h1>
          <p className="text-muted-foreground">
            매일 4번, 특별한 인연을 만나보세요
          </p>
        </div>

        <div className="space-y-8">
          {groupedMatches.map((slot) => (
            <div key={slot.hour} className="space-y-4">
              <div className="flex items-center gap-3">
                {slot.isUnlocked ? (
                  <Clock className="w-5 h-5 text-primary" />
                ) : (
                  <Lock className="w-5 h-5 text-muted-foreground" />
                )}
                <h2 className="text-xl font-medium">{slot.label}</h2>
                <Badge variant={slot.isUnlocked ? "default" : "secondary"}>
                  {slot.isUnlocked ? "공개됨" : "잠김"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {slot.matches.map((match, index) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    isUnlocked={slot.isUnlocked}
                    onViewProfile={() => {
                      if (match.matchedUser) {
                        setSelectedUser(match.matchedUser);
                        setSelectedMatch(match);
                      }
                    }}
                    isPending={actionMutation.isPending}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={() => {
        setSelectedUser(null);
        setSelectedMatch(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>프로필</DialogTitle>
          </DialogHeader>
          {selectedUser && selectedMatch && (
            <UserProfile
              user={selectedUser}
              match={selectedMatch}
              onAction={handleAction}
              isPending={actionMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {userToRate && (
        <RatingModal
          open={ratingModalOpen}
          onClose={() => {
            setRatingModalOpen(false);
            setUserToRate(null);
          }}
          user={userToRate.user}
          onSubmit={handleRatingSubmit}
        />
      )}

      <AlertDialog open={confirmLikeOpen} onOpenChange={setConfirmLikeOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>좋아요 보내기</AlertDialogTitle>
            <AlertDialogDescription>
              좋아요를 보내시겠습니까?<br />
              <span className="font-semibold text-primary">4 bonus</span>가 사용됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-like">아니요</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLike} data-testid="button-confirm-like">네</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface MatchCardProps {
  match: MatchData;
  isUnlocked: boolean;
  onViewProfile: () => void;
  isPending: boolean;
}

function MatchCard({ match, isUnlocked, onViewProfile, isPending }: MatchCardProps) {
  if (!isUnlocked) {
    return (
      <Card className="overflow-hidden">
        <div className="aspect-[3/4] bg-muted flex items-center justify-center">
          <div className="text-center space-y-2 px-2">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="text-xs text-muted-foreground">아직 공개되지<br/>않았습니다</p>
          </div>
        </div>
      </Card>
    );
  }

  const user = match.matchedUser;
  if (!user) {
    return null;
  }

  const age = user.birthDate
    ? new Date().getFullYear() - new Date(user.birthDate).getFullYear()
    : null;

  const hasAction = !!match.action;

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-match-${user.id}`}>
      <div className="aspect-[3/4] relative">
        {user.photos && user.photos.length > 0 ? (
          <img
            src={user.photos[0]}
            alt={user.nickname || user.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <p className="text-3xl font-bold text-primary/30">{(user.nickname || user.name)[0]}</p>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <h3 className="text-white text-base font-semibold">
            {user.nickname || user.name}, {age}
          </h3>
          <div className="flex gap-1 mt-1 flex-wrap">
            {user.job && (
              <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0">
                {user.job}
              </Badge>
            )}
            {user.height && (
              <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0">
                {user.height}cm
              </Badge>
            )}
          </div>
        </div>
      </div>
      <CardContent className="p-3 space-y-2">
        {user.bio && (
          <p className="text-xs text-muted-foreground line-clamp-2">{user.bio}</p>
        )}
        <Button
          variant="outline"
          className="w-full h-9 text-sm"
          onClick={onViewProfile}
          data-testid={`button-view-profile-${user.id}`}
        >
          프로필 보기
        </Button>
        {hasAction && (
          <div className="text-center py-1">
            <Badge variant={match.action === "like" ? "default" : "secondary"} className="text-xs">
              {match.action === "like" ? "좋아요 ❤️" : "패스"}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface UserProfileProps {
  user: User;
  match: MatchData;
  onAction: (targetUserId: string, action: "like" | "pass", matchedUser?: User) => void;
  isPending: boolean;
}

function UserProfile({ user, match, onAction, isPending }: UserProfileProps) {
  const age = user.birthDate
    ? new Date().getFullYear() - new Date(user.birthDate).getFullYear()
    : null;

  const hasAction = !!match.action;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2">
        {user.photos && user.photos.map((photo, idx) => (
          <img
            key={idx}
            src={photo}
            alt={`${user.nickname || user.name} ${idx + 1}`}
            className="w-full aspect-square object-cover rounded-md"
          />
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg mb-2">기본 정보</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">별명</span>
              <span>{user.nickname || user.name}, {age}세</span>
            </div>
            {user.height && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">키</span>
                <span>{user.height}cm</span>
              </div>
            )}
            {user.job && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">직업</span>
                <span>{user.job}</span>
              </div>
            )}
            {user.education && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">학력</span>
                <span>{user.education}</span>
              </div>
            )}
          </div>
        </div>

        {user.bio && (
          <div>
            <h3 className="font-semibold text-lg mb-2">자기소개</h3>
            <p className="text-sm">{user.bio}</p>
          </div>
        )}

        {(user.dateStyle || user.hobby || user.interestField || user.offDayActivity) && (
          <div>
            <h3 className="font-semibold text-lg mb-2">Self Interview</h3>
            <div className="space-y-3 text-sm">
              {user.dateStyle && (
                <div>
                  <p className="text-muted-foreground mb-1">어떤 데이트를 하고 싶나요?</p>
                  <p>{user.dateStyle}</p>
                </div>
              )}
              {user.hobby && (
                <div>
                  <p className="text-muted-foreground mb-1">평소 즐기는 취미는 무엇인가요?</p>
                  <p>{user.hobby}</p>
                </div>
              )}
              {user.interestField && (
                <div>
                  <p className="text-muted-foreground mb-1">어떤 분야에 관심이 많은가요?</p>
                  <p>{user.interestField}</p>
                </div>
              )}
              {user.offDayActivity && (
                <div>
                  <p className="text-muted-foreground mb-1">일하지 않는 날에는 무엇을 하나요?</p>
                  <p>{user.offDayActivity}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {user.idealType && (
          <div>
            <h3 className="font-semibold text-lg mb-2">원하는 이상형</h3>
            <p className="text-sm">{user.idealType}</p>
          </div>
        )}

        {user.interests && user.interests.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg mb-2">관심사</h3>
            <div className="flex flex-wrap gap-2">
              {user.interests.map((interest) => (
                <Badge key={interest} variant="secondary">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className="font-semibold text-lg mb-2">라이프스타일</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {user.mbti && (
              <div>
                <p className="text-muted-foreground">MBTI</p>
                <p>{user.mbti}</p>
              </div>
            )}
            {user.religion && (
              <div>
                <p className="text-muted-foreground">종교</p>
                <p>{user.religion}</p>
              </div>
            )}
            {user.drinking && (
              <div>
                <p className="text-muted-foreground">음주</p>
                <p>{user.drinking}</p>
              </div>
            )}
            {user.smoking && (
              <div>
                <p className="text-muted-foreground">흡연</p>
                <p>{user.smoking}</p>
              </div>
            )}
          </div>
        </div>

        {user.personalValues && user.personalValues.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg mb-2">개인 가치관</h3>
            <div className="flex flex-wrap gap-2">
              {user.personalValues.map((value) => (
                <Badge key={value} variant="secondary">
                  {value}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {user.relationshipValues && user.relationshipValues.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg mb-2">연애 가치관</h3>
            <div className="flex flex-wrap gap-2">
              {user.relationshipValues.map((value) => (
                <Badge key={value} variant="secondary">
                  {value}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {!hasAction ? (
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={() => onAction(user.id, "pass", user)}
              disabled={isPending}
              data-testid={`button-pass-${user.id}`}
            >
              <X className="w-5 h-5 mr-2" />
              패스
            </Button>
            <Button
              variant="default"
              className="flex-1 h-12 bg-primary"
              onClick={() => onAction(user.id, "like", user)}
              disabled={isPending}
              data-testid={`button-like-${user.id}`}
            >
              <Heart className="w-5 h-5 mr-2" />
              좋아요
            </Button>
          </div>
        ) : (
          <div className="text-center pt-4">
            <Badge variant={match.action === "like" ? "default" : "secondary"} className="text-base px-4 py-2">
              {match.action === "like" ? "좋아요를 보냈습니다" : "패스했습니다"}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
