import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Eye, MessageCircle, ThumbsUp, ThumbsDown, Heart } from "lucide-react";
import { type Post, type User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MouseEvent } from "react";
import { useState } from "react";

interface PostWithDetails extends Post {
  author: User;
  commentCount: number;
}

export default function PostList() {
  const params = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const category = params.category || "free";
  const { toast } = useToast();
  const userId = "temp-user-id";
  const [confirmInterestOpen, setConfirmInterestOpen] = useState(false);
  const [pendingInterestUserId, setPendingInterestUserId] = useState<string | null>(null);

  const { data: posts, isLoading } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts", category],
    queryFn: async () => {
      const response = await fetch(`/api/posts?category=${category}`);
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
    setPendingInterestUserId(toUserId);
    setConfirmInterestOpen(true);
  };

  const handleConfirmInterest = () => {
    setConfirmInterestOpen(false);
    if (pendingInterestUserId) {
      interestMutation.mutate(pendingInterestUserId);
      setPendingInterestUserId(null);
    }
  };

  const tabs = [
    { id: "all", label: "전체", path: "/lounge" },
    { id: "free", label: "자유", path: "/posts/free" },
    { id: "celeb", label: "셀소", path: "/posts/celeb" },
    { id: "story", label: "스토리", path: "/posts/story" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background sticky top-14 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <nav className="flex items-center gap-6">
              {tabs.map((tab) => (
                <Link 
                  key={tab.id} 
                  href={tab.path}
                  className={`py-3 px-1 border-b-2 transition-colors ${
                    (tab.id === "all" && !category) ||
                    (tab.id === category)
                      ? "border-foreground text-foreground font-semibold"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
            <Button
              size="sm"
              onClick={() => setLocation(`/posts/${category}/new`)}
              data-testid="button-create-post"
            >
              <Plus className="w-4 h-4 mr-1" />
              글쓰기
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-3">
        {!posts || posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">아직 작성된 글이 없습니다</p>
            <Button
              className="mt-4"
              onClick={() => setLocation(`/posts/${category}/new`)}
              data-testid="button-first-post"
            >
              첫 글 작성하기
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/posts/${category}/${post.id}`}>
                <Card className="hover-elevate" data-testid={`card-post-${post.id}`}>
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold text-lg line-clamp-1">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {post.content}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span>{post.author.nickname || post.author.name}</span>
                        <button
                          onClick={(e) => handleInterest(e, post.userId)}
                          className="p-1 hover-elevate active-elevate-2 rounded-md"
                          data-testid={`button-interest-${post.author.id}`}
                        >
                          <Heart className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {post.viewCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {post.commentCount || 0}
                        </span>
                        <span>
                          {post.createdAt ? formatDistanceToNow(new Date(post.createdAt), {
                            addSuffix: true,
                            locale: ko,
                          }) : ""}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <button
                        onClick={(e) => handleReaction(e, post.id, "like")}
                        className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                        data-testid={`button-like-${post.id}`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>좋아요</span>
                      </button>
                      <button
                        onClick={(e) => handleReaction(e, post.id, "dislike")}
                        className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                        data-testid={`button-dislike-${post.id}`}
                      >
                        <ThumbsDown className="w-4 h-4" />
                        <span>싫어요</span>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={confirmInterestOpen} onOpenChange={setConfirmInterestOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>호감 보내기</AlertDialogTitle>
            <AlertDialogDescription>
              호감을 보내시겠습니까?<br />
              <span className="font-semibold text-primary">4 bonus</span>가 사용됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-interest">아니요</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmInterest} data-testid="button-confirm-interest">네</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
