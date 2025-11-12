import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell } from "lucide-react";

export default function Notice() {
  const notices = [
    {
      id: 1,
      title: "서비스 이용약관 업데이트 안내",
      date: "2024-01-15",
      content: "더 나은 서비스 제공을 위해 이용약관이 업데이트되었습니다.",
    },
    {
      id: 2,
      title: "새로운 기능이 추가되었습니다",
      date: "2024-01-10",
      content: "프로필 편집 기능이 추가되어 더욱 편리하게 사용하실 수 있습니다.",
    },
    {
      id: 3,
      title: "정기 점검 안내",
      date: "2024-01-05",
      content: "매주 수요일 새벽 2시~4시 정기 점검이 진행됩니다.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-semibold">공지사항</h1>
        </div>

        {notices.map((notice) => (
          <Card key={notice.id} data-testid={`card-notice-${notice.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{notice.title}</CardTitle>
                <span className="text-sm text-muted-foreground">{notice.date}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{notice.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
