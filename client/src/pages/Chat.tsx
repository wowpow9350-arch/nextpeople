import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Send } from "lucide-react";
import { type User, type Message } from "@shared/schema";
import { format, isToday, isYesterday } from "date-fns";
import { ko } from "date-fns/locale";
import { useAuth } from "@/lib/auth";

interface ConversationDetails {
  id: string;
  user1Id: string;
  user2Id: string;
  otherUser: User;
  lastMessageAt: Date | null;
  createdAt: Date | null;
}

export default function Chat() {
  const [, params] = useRoute("/chat/:conversationId");
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const conversationId = params?.conversationId;

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [authLoading, user, setLocation]);

  const userId = user?.id;

  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/conversations", conversationId, "messages"],
    queryFn: async () => {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      if (!response.ok) throw new Error("Failed to fetch messages");
      return response.json();
    },
    enabled: !!conversationId && !!userId,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });

  useEffect(() => {
    if (conversationId && messages && messages.length > 0) {
      const hasUnreadMessages = messages.some(
        (msg) => !msg.isRead && msg.senderId !== userId
      );

      if (hasUnreadMessages) {
        apiRequest("PUT", `/api/messages/read/${conversationId}`, {})
          .then(() => {
            queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
          })
          .catch((error) => {
            console.error("Failed to mark messages as read:", error);
          });
      }
    }
  }, [conversationId, messages, userId]);

  const { data: conversations } = useQuery<ConversationDetails[]>({
    queryKey: ["/api/conversations"],
    queryFn: async () => {
      const response = await fetch("/api/conversations");
      if (!response.ok) throw new Error("Failed to fetch conversations");
      return response.json();
    },
    enabled: !!conversationId && !!userId,
  });

  const conversation = conversations?.find((c) => c.id === conversationId);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/messages", {
        conversationId,
        content,
      });
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (messageText.trim() && !sendMessageMutation.isPending) {
      setPendingMessage(messageText.trim());
      setConfirmSendOpen(true);
    }
  };

  const handleConfirmSend = () => {
    setConfirmSendOpen(false);
    if (pendingMessage) {
      sendMessageMutation.mutate(pendingMessage);
      setPendingMessage(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!conversationId) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  const otherUser = conversation?.otherUser;
  const age = otherUser?.birthDate
    ? new Date().getFullYear() - new Date(otherUser.birthDate).getFullYear()
    : null;

  return (
    <div className="h-screen bg-background flex flex-col">
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/conversations")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          {otherUser && (
            <div className="flex items-center gap-3 flex-1">
              <Avatar className="w-10 h-10">
                {otherUser.photos && otherUser.photos.length > 0 ? (
                  <AvatarImage src={otherUser.photos[0]} alt={otherUser.nickname || otherUser.name} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {(otherUser.nickname || otherUser.name)[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">
                  {otherUser.nickname || otherUser.name}
                  {age && <span className="text-muted-foreground">, {age}</span>}
                </h2>
                {otherUser.job && (
                  <p className="text-xs text-muted-foreground">{otherUser.job}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {messages && messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                대화를 시작해보세요!
              </p>
            </div>
          ) : (
            messages?.map((message, index) => {
              const isMyMessage = message.senderId === userId;
              const showDateDivider =
                index === 0 ||
                !isSameDay(
                  new Date(message.createdAt!),
                  new Date(messages[index - 1].createdAt!)
                );

              return (
                <div key={message.id}>
                  {showDateDivider && (
                    <div className="flex justify-center my-4">
                      <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                        {formatMessageDate(new Date(message.createdAt!))}
                      </span>
                    </div>
                  )}
                  <MessageBubble message={message} isMyMessage={isMyMessage} />
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="border-t bg-card sticky bottom-0">
        <div className="max-w-4xl mx-auto p-4">
          <div className="flex gap-2">
            <Input
              placeholder="메시지를 입력하세요..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              data-testid="input-message"
            />
            <Button
              onClick={handleSend}
              disabled={!messageText.trim() || sendMessageMutation.isPending}
              size="icon"
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={confirmSendOpen} onOpenChange={setConfirmSendOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>메시지 보내기</AlertDialogTitle>
            <AlertDialogDescription>
              메시지를 보내시겠습니까?<br />
              <span className="font-semibold text-primary">12 bonus</span>가 사용됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-message">아니요</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSend} data-testid="button-confirm-message">네</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MessageBubble({ message, isMyMessage }: { message: Message; isMyMessage: boolean }) {
  return (
    <div className={`flex ${isMyMessage ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[70%] ${isMyMessage ? "items-end" : "items-start"} flex flex-col`}>
        <Card
          className={`${
            isMyMessage
              ? "bg-primary text-primary-foreground"
              : "bg-muted"
          } border-0`}
          data-testid={`message-${message.id}`}
        >
          <div className="px-4 py-2">
            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        </Card>
        <span className="text-xs text-muted-foreground mt-1 px-1">
          {format(new Date(message.createdAt!), "a h:mm", { locale: ko })}
        </span>
      </div>
    </div>
  );
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function formatMessageDate(date: Date): string {
  if (isToday(date)) {
    return "오늘";
  } else if (isYesterday(date)) {
    return "어제";
  } else {
    return format(date, "M월 d일 (E)", { locale: ko });
  }
}
