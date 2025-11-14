import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, User as UserIcon, CheckCircle2, Clock, Info } from "lucide-react";
import { useLocation } from "wouter";
import { type User, type MatchAction, type Interest, type SenderPreview } from "@shared/schema";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";

type LikedMatch = MatchAction & { matchedUser: User };
interface InterestWithSender extends Interest {
  sender: Partial<SenderPreview>;
}

export default function LikedMatches() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("sent");

  const { data: likedMatches, isLoading: loadingLiked } = useQuery<LikedMatch[]>({
    queryKey: ["/api/matches/liked"],
  });

  const { data: receivedInterests, isLoading: loadingReceived } = useQuery<InterestWithSender[]>({
    queryKey: ["/api/interests/received"],
  });

  const isLoading = loadingLiked || loadingReceived;

  const getTimeRemaining = (createdAt: Date | null) => {
    if (!createdAt) return "만료됨";
    const created = new Date(createdAt);
    const expiryDate = new Date(created.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();
    const hoursRemaining = Math.max(0, Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60)));
    return `${hoursRemaining}시간 남음`;
  };

  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return "??";
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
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
      {/* 헤더 */}
      <div className="sticky top-0 bg-background border-b z-10">
        <div className="flex items-center justify-between px-4 h-14">
          <h1 className="text-lg font-semibold">관심</h1>
          <div className="flex items-center gap-3">
            <button className="text-muted-foreground" data-testid="button-notifications">
              <Bell className="w-5 h-5" />
            </button>
            <button className="text-muted-foreground" data-testid="button-profile">
              <UserIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 탭 */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full rounded-none border-b bg-background h-12">
          <TabsTrigger 
            value="received" 
            className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-foreground"
            data-testid="tab-received"
          >
            받은 관심
          </TabsTrigger>
          <TabsTrigger 
            value="sent" 
            className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-foreground"
            data-testid="tab-sent"
          >
            보낸 관심
          </TabsTrigger>
        </TabsList>

        {/* 받은 관심 탭 */}
        <TabsContent value="received" className="mt-0">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-base font-medium">내 프로필을 조회했어요</h2>
              <Info className="w-4 h-4 text-muted-foreground" />
            </div>

            {!receivedInterests || receivedInterests.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                받은 관심이 없습니다
              </div>
            ) : (
              <div className="space-y-3">
                {receivedInterests.map((interest) => {
                  const isViewed = !!interest.viewedAt;
                  const isRefunded = !!interest.refundedAt;
                  
                  return (
                    <div
                      key={interest.id}
                      className="flex items-center gap-3 py-3 cursor-pointer hover-elevate active-elevate-2"
                      onClick={() => setLocation(`/profile/${interest.fromUserId}?from=interest&interestId=${interest.id}`)}
                      data-testid={`interest-${interest.id}`}
                    >
                      <Avatar className="w-14 h-14">
                        <AvatarImage src={interest.sender.photos?.[0]} className={!isViewed ? "blur-lg" : ""} />
                        <AvatarFallback className={interest.sender.gender === "female" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}>
                          {isViewed ? interest.sender.name?.[0] : "?"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-medium">{isViewed ? interest.sender.name : "???"}</span>
                          <span className="text-sm text-muted-foreground">·</span>
                          <span className="text-sm text-muted-foreground">{isViewed ? `${calculateAge(interest.sender.birthDate)}세` : "??세"}</span>
                          {isViewed && (
                            <CheckCircle2 className="w-4 h-4 text-blue-500" />
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {isViewed ? `${interest.sender.job || "정보 없음"} · ${interest.sender.education || "정보 없음"}` : "??? · ???"}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-orange-600">
                        <Clock className="w-4 h-4" />
                        <span>{isRefunded ? "만료됨" : getTimeRemaining(interest.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 안내 문구 */}
            {receivedInterests && receivedInterests.length > 0 && (
              <div className="mt-6 p-3 bg-muted/50 rounded-md text-xs text-muted-foreground">
                탈퇴/일시정지/이용제한 처리된 회원은 목록에서 자동으로 삭제됩니다.
              </div>
            )}
          </div>
        </TabsContent>

        {/* 보낸 관심 탭 */}
        <TabsContent value="sent" className="mt-0">
          <div className="p-4">
            <h2 className="text-base font-medium mb-4">내가 높은 점수를 보냈어요</h2>

            {!likedMatches || likedMatches.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                보낸 관심이 없습니다
              </div>
            ) : (
              <div className="space-y-3">
                {likedMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center gap-3 py-3 cursor-pointer hover-elevate active-elevate-2"
                    onClick={() => setLocation(`/profile/${match.matchedUser.id}`)}
                    data-testid={`card-liked-${match.id}`}
                  >
                    <Avatar className="w-14 h-14">
                      <AvatarImage src={match.matchedUser.photos?.[0]} />
                      <AvatarFallback className={match.matchedUser.gender === "female" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}>
                        {match.matchedUser.name?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-medium">{match.matchedUser.nickname || match.matchedUser.name}</span>
                        <span className="text-sm text-muted-foreground">·</span>
                        <span className="text-sm text-muted-foreground">{calculateAge(match.matchedUser.birthDate)}세</span>
                        <CheckCircle2 className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {match.matchedUser.job || "정보 없음"} · {match.matchedUser.education || "정보 없음"}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-orange-600">
                      <Clock className="w-4 h-4" />
                      <span>6일 남음</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 추가 섹션: 내가 프로필을 역어봤어요 */}
            {likedMatches && likedMatches.length > 0 && (
              <div className="mt-8">
                <h2 className="text-base font-medium mb-4">내가 프로필을 역어봤어요</h2>
                <div className="text-center py-8 text-muted-foreground text-sm">
                  조회한 프로필이 없습니다
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
