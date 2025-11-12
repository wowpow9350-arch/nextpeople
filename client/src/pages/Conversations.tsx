import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Heart } from "lucide-react";
import { type User, type Conversation, type Message } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

interface ConversationWithDetails extends Conversation {
  otherUser: User;
  lastMessage?: Message;
}

export default function Conversations() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [authLoading, user, setLocation]);

  const userId = user?.id;

  const { data: conversations, isLoading } = useQuery<ConversationWithDetails[]>({
    queryKey: ["/api/conversations", userId],
    queryFn: async () => {
      if (!userId) throw new Error("Not authenticated");
      const response = await fetch(`/api/conversations?userId=${userId}`);
      if (!response.ok) throw new Error("Failed to fetch conversations");
      return response.json();
    },
    enabled: !!userId,
  });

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

  if (!conversations || conversations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-semibold">아직 매칭된 대화가 없습니다</h1>
          <p className="text-muted-foreground">
            서로 좋아요를 누르면 대화를 시작할 수 있어요
          </p>
          <Link 
            href="/matching"
            className="inline-block mt-4 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover-elevate active-elevate-2"
          >
            매칭 보러가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">대화</h1>
          <p className="text-muted-foreground">
            {conversations.length}개의 매칭
          </p>
        </div>

        <div className="space-y-3">
          {conversations.map((conversation) => (
            <ConversationCard
              key={conversation.id}
              conversation={conversation}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ConversationCard({ conversation }: { conversation: ConversationWithDetails }) {
  const { otherUser, lastMessage } = conversation;
  
  const age = otherUser.birthDate
    ? new Date().getFullYear() - new Date(otherUser.birthDate).getFullYear()
    : null;

  const timeAgo = lastMessage?.createdAt
    ? formatDistanceToNow(new Date(lastMessage.createdAt), {
        addSuffix: true,
        locale: ko,
      })
    : null;

  return (
    <Link href={`/chat/${conversation.id}`}>
      <Card className="hover-elevate" data-testid={`card-conversation-${conversation.id}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-14 h-14">
              {otherUser.photos && otherUser.photos.length > 0 ? (
                <AvatarImage src={otherUser.photos[0]} alt={otherUser.nickname || otherUser.name} />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                {(otherUser.nickname || otherUser.name)[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">
                  {otherUser.nickname || otherUser.name}
                  {age && <span className="text-muted-foreground">, {age}</span>}
                </h3>
              </div>
              {lastMessage ? (
                <p className="text-sm text-muted-foreground truncate">
                  {lastMessage.content}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  아직 메시지가 없습니다
                </p>
              )}
            </div>

            <div className="flex flex-col items-end gap-2">
              {timeAgo && (
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {timeAgo}
                </span>
              )}
              {!lastMessage?.isRead && lastMessage?.senderId !== "temp-user-id" && (
                <Badge variant="default" className="h-5 w-5 p-0 flex items-center justify-center rounded-full">
                  <span className="sr-only">새 메시지</span>
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
