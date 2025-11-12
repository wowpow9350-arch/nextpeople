import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function NotificationSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    matchSuccess: true,
    newMessage: true,
    interestViewed: true,
    comment: true,
    loungeLike: true,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {
    toast({
      title: "저장 완료",
      description: "알림 설정이 저장되었습니다.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/settings">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold">알림설정</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">매칭 알림</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="match-success" className="font-normal">
                매칭 성공
              </Label>
              <Switch
                id="match-success"
                checked={settings.matchSuccess}
                onCheckedChange={() => handleToggle("matchSuccess")}
                data-testid="switch-match-success"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              상호 좋아요로 매칭이 성공했을 때 알림을 받습니다
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">메시지 알림</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="new-message" className="font-normal">
                새 메시지
              </Label>
              <Switch
                id="new-message"
                checked={settings.newMessage}
                onCheckedChange={() => handleToggle("newMessage")}
                data-testid="switch-new-message"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              새로운 메시지를 받았을 때 알림을 받습니다
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">호감 알림</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="interest-viewed" className="font-normal">
                호감 확인
              </Label>
              <Switch
                id="interest-viewed"
                checked={settings.interestViewed}
                onCheckedChange={() => handleToggle("interestViewed")}
                data-testid="switch-interest-viewed"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              누군가 내 프로필을 조회했을 때 알림을 받습니다
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">라운지 알림</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="comment" className="font-normal">
                  댓글
                </Label>
                <Switch
                  id="comment"
                  checked={settings.comment}
                  onCheckedChange={() => handleToggle("comment")}
                  data-testid="switch-comment"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                내 게시글에 댓글이 달렸을 때 알림을 받습니다
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="lounge-like" className="font-normal">
                  좋아요
                </Label>
                <Switch
                  id="lounge-like"
                  checked={settings.loungeLike}
                  onCheckedChange={() => handleToggle("loungeLike")}
                  data-testid="switch-lounge-like"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                내 게시글에 좋아요를 받았을 때 알림을 받습니다
              </p>
            </div>
          </CardContent>
        </Card>

        <Button
          className="w-full"
          onClick={handleSave}
          data-testid="button-save-settings"
        >
          저장
        </Button>
      </div>
    </div>
  );
}
