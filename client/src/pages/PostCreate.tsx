import { useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function PostCreate() {
  const params = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const userId = "temp-user-id";

  const category = params.category || "free";
  const categoryName = category === "free" ? "자유 게시판" : "셀소 게시판";

  const createPostMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/posts", {
        userId,
        category,
        title,
        content,
      });
    },
    onSuccess: (data: any) => {
      toast({
        title: "게시글이 작성되었습니다",
      });
      setLocation(`/posts/${category}/${data.id}`);
    },
    onError: () => {
      toast({
        title: "게시글 작성에 실패했습니다",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (title.trim() && content.trim() && !createPostMutation.isPending) {
      createPostMutation.mutate();
    }
  };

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
          <h1 className="text-xl font-semibold">글쓰기</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{categoryName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Input
                placeholder="제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="input-title"
              />
            </div>
            <div>
              <Textarea
                placeholder="내용을 입력하세요"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-64"
                data-testid="textarea-content"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setLocation(`/posts/${category}`)}
                data-testid="button-cancel"
              >
                취소
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!title.trim() || !content.trim() || createPostMutation.isPending}
                data-testid="button-submit"
              >
                작성하기
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
