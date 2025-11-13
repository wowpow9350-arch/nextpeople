import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, MessageCircle, Plus } from "lucide-react";
import { type Post, type User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface PostWithDetails extends Post {
  author: User;
  commentCount: number;
}

export default function Lounge() {
  const [location] = useLocation();
  
  const tabs = [
    { id: "celeb", label: "셀소", path: "/posts/celeb" },
    { id: "free", label: "자유", path: "/posts/free" },
  ];

  const currentTab = location.includes("/posts/free") ? "free" : "celeb";
  const currentPath = location.includes("/posts/free") ? "/posts/free" : "/posts/celeb";

  const { data: posts } = useQuery<PostWithDetails[]>({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const response = await fetch("/api/posts");
      if (!response.ok) throw new Error("Failed to fetch posts");
      return response.json();
    },
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="border-b bg-background sticky top-14 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center gap-6">
            {tabs.map((tab) => (
              <Link 
                key={tab.id} 
                href={tab.path}
                className={`py-3 px-1 border-b-2 transition-colors ${
                  currentTab === tab.id
                    ? "border-foreground text-foreground font-semibold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`tab-${tab.id}`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-3">
        {!posts || posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">아직 작성된 글이 없습니다</p>
          </div>
        ) : (
          posts.map((post) => (
            <Link key={post.id} href={`/posts/${post.category}/${post.id}`}>
              <Card className="hover-elevate" data-testid={`card-post-${post.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {(post.author.nickname || post.author.name).charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <h3 className="font-semibold text-base line-clamp-1">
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
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      <Link href={`${currentPath}/new`}>
        <Button 
          size="icon"
          className="fixed bottom-20 right-6 h-14 w-14 rounded-full shadow-lg z-50"
          data-testid="button-create-post"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </Link>
    </div>
  );
}
