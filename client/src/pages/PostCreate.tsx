import { useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Image, Check, Mic } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function PostCreate() {
  const params = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(params.category || "celeb");
  const userId = "temp-user-id";

  const category = selectedCategory;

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
    <div className="min-h-screen bg-background flex flex-col">
      {/* 상단 헤더 */}
      <div className="sticky top-0 bg-background border-b z-10">
        <div className="flex items-center justify-between px-4 h-14">
          <Button
            variant="ghost"
            onClick={() => setLocation(`/posts/${category}`)}
            data-testid="button-cancel"
            className="text-muted-foreground"
          >
            취소
          </Button>
          <h1 className="text-base font-medium">글쓰기</h1>
          <Button
            variant="ghost"
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || createPostMutation.isPending}
            data-testid="button-submit"
            className="text-foreground font-medium"
          >
            등록
          </Button>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-4">
          {/* 토픽 선택 */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full h-12 border-b border-t-0 border-x-0 rounded-none px-0" data-testid="select-category">
              <SelectValue placeholder="토픽을 선택하세요" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="celeb">셀소</SelectItem>
              <SelectItem value="free">자유</SelectItem>
            </SelectContent>
          </Select>

          {/* 제목 입력 */}
          <Input
            placeholder="제목을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border-b border-t-0 border-x-0 rounded-none px-0 h-12"
            data-testid="input-title"
          />

          {/* 내용 입력 */}
          <Textarea
            placeholder="내용을 입력하세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-64 border-0 px-0 resize-none focus-visible:ring-0"
            data-testid="textarea-content"
          />

          {/* 안내 문구 */}
          <div className="text-xs text-muted-foreground leading-relaxed">
            연락처/SNS계정 공유, 욕설/비방 등 게시물 가이드라인을 위반할 경우 임의로 게시물이 삭제되거나 계정이 이용제한 될 수 있습니다.
          </div>
        </div>
      </div>

      {/* 하단 툴바 */}
      <div className="sticky bottom-0 bg-background border-t">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-4">
            <button className="text-muted-foreground" data-testid="button-image">
              <Image className="w-5 h-5" />
            </button>
            <button className="text-muted-foreground" data-testid="button-checkbox">
              <Check className="w-5 h-5" />
            </button>
            <button className="text-muted-foreground" data-testid="button-mic">
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <div className="text-xs text-muted-foreground">
            이성 댓글만 허용
          </div>
        </div>
      </div>
    </div>
  );
}
