import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon, Eye, MessageCircle } from "lucide-react";
import { type Post, type User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";

interface PostWithAuthor extends Post {
  author: User;
}

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const { data: posts, isLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/posts/search", submittedQuery],
    queryFn: async () => {
      const response = await fetch(`/api/posts/search?q=${encodeURIComponent(submittedQuery)}`);
      if (!response.ok) throw new Error("Failed to search posts");
      return response.json();
    },
    enabled: submittedQuery.length > 0,
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setSubmittedQuery(searchQuery.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <h1 className="text-2xl font-semibold">검색</h1>

        <div className="flex gap-2">
          <Input
            placeholder="검색어를 입력하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            data-testid="input-search"
          />
          <Button onClick={handleSearch} data-testid="button-search">
            <SearchIcon className="w-4 h-4" />
          </Button>
        </div>

        {isLoading && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">검색 중...</p>
          </div>
        )}

        {!isLoading && submittedQuery && posts && posts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">검색 결과가 없습니다</p>
          </div>
        )}

        {!isLoading && posts && posts.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {posts.length}개의 게시글을 찾았습니다
            </p>
            {posts.map((post) => (
              <Link key={post.id} href={`/posts/${post.category}/${post.id}`}>
                <Card className="hover-elevate" data-testid={`card-post-${post.id}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded">
                        {post.category === "free" ? "자유" : "셀소"}
                      </span>
                    </div>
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
