import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ArrowLeft, Eye, MessageCircle, ThumbsUp, ThumbsDown, Heart } from "lucide-react";
import { type Post, type User, type PostComment } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PostWithAuthor extends Post {
  author: User;
}

interface CommentWithAuthor extends PostComment {
  author: User;
}

export default function PostDetail() {
  const params = useParams<{ category: string; postId: string }>();
  const [, setLocation] = useLocation();
  const [commentText, setCommentText] = useState("");
  const { toast } = useToast();
  const userId = "temp-user-id";
  const [confirmInterestOpen, setConfirmInterestOpen] = useState(false);
  const [pendingInterestUserId, setPendingInterestUserId] = useState<string | null>(null);

  const category = params.category || "free";
  const postId = params.postId || "";

  const { data: post, isLoading } = useQuery<PostWithAuthor>({
    queryKey: ["/api/posts", postId],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}`);
      if (!response.ok) throw new Error("Failed to fetch post");
      return response.json();
    },
    enabled: !!postId,
  });

  const { data: comments } = useQuery<CommentWithAuthor[]>({
    queryKey: ["/api/posts", postId, "comments"],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (!response.ok) throw new Error("Failed to fetch comments");
      return response.json();
    },
    enabled: !!postId,
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/posts/${postId}/comments`, {
        userId,
        content,
      });
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId, "comments"] });
    },
  });

  const reactionMutation = useMutation({
    mutationFn: async (reactionType: "like" | "dislike") => {
      return await apiRequest("POST", `/api/posts/${postId}/reactions`, { userId, reactionType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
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

  const handleSubmitComment = () => {
    if (commentText.trim() && !commentMutation.isPending) {
      commentMutation.mutate(commentText.trim());
    }
  };

  const handleReaction = (reactionType: "like" | "dislike") => {
    reactionMutation.mutate(reactionType);
  };

  const handleInterest = (toUserId: string) => {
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">게시글을 찾을 수 없습니다</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation(`/posts/${category}`)}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">게시글</h1>
        </div>

        <Card data-testid="card-post-detail">
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold">{post.title}</h2>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span>{post.author.nickname || post.author.name}</span>
                  <button
                    onClick={() => handleInterest(post.userId)}
                    className="p-1 hover-elevate active-elevate-2 rounded-md"
                    data-testid={`button-interest-${post.author.id}`}
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {post.viewCount || 0}
                  </span>
                  <span>
                    {post.createdAt ? formatDistanceToNow(new Date(post.createdAt), {
                      addSuffix: true,
                      locale: ko,
                    }) : ""}
                  </span>
                </div>
              </div>
            </div>
            <div className="border-t pt-4">
              <p className="whitespace-pre-wrap">{post.content}</p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t">
              <button
                onClick={() => handleReaction("like")}
                className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-3 py-2 rounded-md"
                data-testid={`button-like-${post.id}`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>좋아요</span>
              </button>
              <button
                onClick={() => handleReaction("dislike")}
                className="flex items-center gap-1 text-sm hover-elevate active-elevate-2 px-3 py-2 rounded-md"
                data-testid={`button-dislike-${post.id}`}
              >
                <ThumbsDown className="w-4 h-4" />
                <span>싫어요</span>
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            <h3 className="font-semibold">
              댓글 {comments?.length || 0}
            </h3>
          </div>

          <div className="space-y-2">
            <Textarea
              placeholder="댓글을 입력하세요..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-20"
              data-testid="textarea-comment"
            />
            <div className="flex justify-end">
              <Button
                onClick={handleSubmitComment}
                disabled={!commentText.trim() || commentMutation.isPending}
                data-testid="button-submit-comment"
              >
                댓글 작성
              </Button>
            </div>
          </div>

          {comments && comments.length > 0 && (
            <div className="space-y-2">
              {comments.map((comment) => (
                <Card key={comment.id} data-testid={`card-comment-${comment.id}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {comment.author.nickname || comment.author.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                          locale: ko,
                        }) : ""}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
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
