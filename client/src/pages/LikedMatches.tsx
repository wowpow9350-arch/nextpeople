import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { type User, type MatchAction } from "@shared/schema";

type LikedMatch = MatchAction & { matchedUser: User };

export default function LikedMatches() {
  const [, setLocation] = useLocation();

  const { data: likedMatches, isLoading } = useQuery<LikedMatch[]>({
    queryKey: ["/api/matches/liked"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!likedMatches || likedMatches.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center">
            <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">좋아요한 카드가 없어요</h2>
            <p className="text-sm text-muted-foreground">
              Today에서 마음에 드는 사람에게 좋아요를 보내보세요!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">좋아요 보낸 카드</h1>
          <p className="text-sm text-muted-foreground">
            {likedMatches.length}명에게 좋아요를 보냈어요
          </p>
        </div>

        <div className="space-y-3">
          {likedMatches.map((match) => (
            <Card 
              key={match.id} 
              className="hover-elevate cursor-pointer"
              onClick={() => setLocation(`/profile/${match.matchedUser.id}`)}
              data-testid={`card-liked-${match.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={match.matchedUser.photos?.[0]} />
                    <AvatarFallback className="text-xl">
                      {match.matchedUser.name?.[0] || '?'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">
                        {match.matchedUser.nickname || match.matchedUser.name}
                      </h3>
                      <Badge variant="secondary">
                        {match.matchedUser.gender === "male" ? "남성" : "여성"}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{match.matchedUser.height}cm</span>
                      {match.matchedUser.job && (
                        <>
                          <span>•</span>
                          <span>{match.matchedUser.job}</span>
                        </>
                      )}
                    </div>

                    {match.matchedUser.bio && (
                      <p className="text-sm mt-2 line-clamp-2 text-muted-foreground">
                        {match.matchedUser.bio}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <Heart className="w-6 h-6 text-primary fill-primary" />
                    {match.rating && (
                      <Badge variant="outline" className="text-xs">
                        ★ {match.rating}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
