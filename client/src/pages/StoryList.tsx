import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { type Post, type User } from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MouseEvent } from "react";

interface PostWithDetails extends Post {
  author: User;
  commentCount: number;
}

export default function StoryList() {
  const params = useParams<{ category: string }>();
  const category = params.category || "story";
  const { toast } = useToast();
  const userId = "temp-user-id";

  const { data: posts, isLoading } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts", category],
    queryFn: async () => {
      const url = category ? `/api/posts?category=${category}` : "/api/posts";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch posts");
      return response.json();
    },
  });

  const reactionMutation = useMutation({
    mutationFn: async ({ postId, reactionType }: { postId: string; reactionType: "like" | "dislike" }) => {
      return await apiRequest("POST", `/api/posts/${postId}/reactions`, { userId, reactionType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", category] });
    },
  });

  const interestMutation = useMutation({
    mutationFn: async (toUserId: string) => {
      return await apiRequest("POST", "/api/interests", { fromUserId: userId, toUserId });
    },
    onSuccess: () => {
      toast({
        title: "호감 전송 완료",
        description: "상대방에게 호감을 보냈습니다.",
      });
    },
  });

  const handleReaction = (e: MouseEvent, postId: string, reactionType: "like" | "dislike") => {
    e.preventDefault();
    e.stopPropagation();
    reactionMutation.mutate({ postId, reactionType });
  };

  const handleInterest = (e: MouseEvent, toUserId: string) => {
    e.preventDefault();
    e.stopPropagation();
    interestMutation.mutate(toUserId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto snap-y snap-mandatory overflow-y-scroll h-screen">
        {!posts || posts.length === 0 ? (
          <div className="h-screen flex items-center justify-center snap-start">
            <p className="text-muted-foreground">아직 작성된 스토리가 없습니다</p>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="h-screen snap-start flex items-center justify-center p-4"
              data-testid={`story-${post.id}`}
            >
              <Card className="w-full max-w-md bg-card/95 backdrop-blur">
                <CardContent className="p-0">
                  <div className="space-y-4">
                    {post.photos && post.photos.length > 0 && (
                      <div className="relative aspect-[3/4] bg-muted rounded-t-lg overflow-hidden">
                        <img
                          src={post.photos[0]}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="px-4 pb-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <Avatar className="w-10 h-10">
                          {post.author.photos?.[0] ? (
                            <AvatarImage src={post.author.photos[0]} />
                          ) : null}
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {(post.author.nickname || post.author.name).charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">
                              {post.author.nickname || post.author.name}
                            </p>
                            <button
                              onClick={(e) => handleInterest(e, post.userId)}
                              className="p-1 hover-elevate active-elevate-2 rounded-md"
                              data-testid={`button-interest-${post.author.id}`}
                            >
                              <Heart className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {post.createdAt
                              ? formatDistanceToNow(new Date(post.createdAt), {
                                  addSuffix: true,
                                  locale: ko,
                                })
                              : ""}
                          </p>
                        </div>
                      </div>

                      {post.title && (
                        <h3 className="font-semibold text-base">{post.title}</h3>
                      )}

                      {post.content && (
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {post.content}
                        </p>
                      )}

                      <div className="flex items-center gap-4 pt-2">
                        <button
                          onClick={(e) => handleReaction(e, post.id, "like")}
                          className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                          data-testid={`button-like-${post.id}`}
                        >
                          <Heart className="w-4 h-4" />
                          <span>좋아요</span>
                        </button>
                        <button
                          onClick={(e) => handleReaction(e, post.id, "dislike")}
                          className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                          data-testid={`button-dislike-${post.id}`}
                        >
                          <Heart className="w-4 h-4" />
                          <span>싫어요</span>
                        </button>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.commentCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
