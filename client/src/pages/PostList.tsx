import { useQuery } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Eye, MessageCircle } from "lucide-react";
import { type Post, type User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";

interface PostWithDetails extends Post {
  author: User;
  commentCount: number;
}

export default function PostList() {
  const params = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const category = params.category || "free";

  const categoryName = category === "free" ? "자유 게시판" : "셀소 게시판";

  const { data: posts, isLoading } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts", category],
    queryFn: async () => {
      const response = await fetch(`/api/posts?category=${category}`);
      if (!response.ok) throw new Error("Failed to fetch posts");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/lounge")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-semibold">{categoryName}</h1>
          </div>
          <Button
            onClick={() => setLocation(`/posts/${category}/new`)}
            data-testid="button-create-post"
          >
            <Plus className="w-4 h-4 mr-2" />
            글쓰기
          </Button>
        </div>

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
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold text-lg line-clamp-1">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {post.content}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{post.author.nickname || post.author.name}</span>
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
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
