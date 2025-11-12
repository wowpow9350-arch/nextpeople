import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type User, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Bell, FileText, HelpCircle, Info } from "lucide-react";
import { useEffect } from "react";

const profileUpdateSchema = insertUserSchema.partial().omit({
  username: true,
  password: true,
  profileCompleted: true,
});

type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;

export default function Profile() {
  const userId = "temp-user-id";
  const { toast } = useToast();

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/profile", userId],
    queryFn: async () => {
      const response = await fetch(`/api/profile/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch profile");
      return response.json();
    },
  });

  const form = useForm<ProfileUpdateData>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: "",
      nickname: "",
      gender: "",
      birthDate: "",
      phone: "",
      bio: "",
      height: undefined,
      job: "",
      education: "",
      dateStyle: "",
      hobby: "",
      interestField: "",
      offDayActivity: "",
      idealType: "",
      mbti: "",
      religion: "",
      drinking: "",
      smoking: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        nickname: user.nickname || "",
        gender: user.gender || "",
        birthDate: user.birthDate || "",
        phone: user.phone || "",
        bio: user.bio || "",
        height: user.height || undefined,
        job: user.job || "",
        education: user.education || "",
        dateStyle: user.dateStyle || "",
        hobby: user.hobby || "",
        interestField: user.interestField || "",
        offDayActivity: user.offDayActivity || "",
        idealType: user.idealType || "",
        mbti: user.mbti || "",
        religion: user.religion || "",
        drinking: user.drinking || "",
        smoking: user.smoking || "",
      });
    }
  }, [user, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileUpdateData) => {
      const { gender, ...updateData } = data;
      return await apiRequest("PUT", `/api/profile/${userId}`, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile", userId] });
      toast({
        title: "프로필 저장 완료",
        description: "프로필이 성공적으로 업데이트되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "저장 실패",
        description: "프로필 업데이트에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileUpdateData) => {
    updateMutation.mutate(data);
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
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <h1 className="text-2xl font-semibold">프로필</h1>

        <Card data-testid="card-profile-edit">
          <CardHeader>
            <CardTitle>프로필 편집</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>이름</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nickname"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>닉네임</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-nickname" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>성별</FormLabel>
                        <FormControl>
                          <Input {...field} disabled data-testid="input-gender" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="birthDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>생년월일</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-birthdate" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>전화번호</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>자기소개</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="자신을 소개해주세요"
                          className="min-h-20"
                          data-testid="textarea-bio"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>키 (cm)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            value={field.value || ""}
                            data-testid="input-height"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="job"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>직업</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} data-testid="input-job" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="education"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>학력</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} data-testid="input-education" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

                <FormField
                  control={form.control}
                  name="dateStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>데이트 스타일</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="예: 조용한 카페" data-testid="input-datestyle" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hobby"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>취미</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="예: 영화 보기, 운동" data-testid="input-hobby" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="interestField"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>관심 분야</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="예: IT, 예술" data-testid="input-interestfield" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="offDayActivity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>휴일 활동</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="예: 집에서 쉬기" data-testid="input-offdayactivity" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="idealType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>이상형</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value || ""}
                          placeholder="이상형을 설명해주세요"
                          className="min-h-20"
                          data-testid="textarea-idealtype"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="mbti"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>MBTI</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} placeholder="예: ENFP" data-testid="input-mbti" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="religion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>종교</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} data-testid="input-religion" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="drinking"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>음주</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-drinking">
                              <SelectValue placeholder="선택하세요" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="안함">안함</SelectItem>
                            <SelectItem value="가끔">가끔</SelectItem>
                            <SelectItem value="자주">자주</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="smoking"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>흡연</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger data-testid="select-smoking">
                              <SelectValue placeholder="선택하세요" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="안함">안함</SelectItem>
                            <SelectItem value="가끔">가끔</SelectItem>
                            <SelectItem value="자주">자주</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateMutation.isPending ? "저장 중..." : "저장"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card data-testid="card-help-section">
          <CardHeader>
            <CardTitle>공지 / 문의</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start"
              data-testid="button-notice"
            >
              <Bell className="w-4 h-4 mr-3" />
              공지사항
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start"
              data-testid="button-matching-guide"
            >
              <Info className="w-4 h-4 mr-3" />
              매칭 이용 안내
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start"
              data-testid="button-lounge-guide"
            >
              <FileText className="w-4 h-4 mr-3" />
              라운지 이용 안내
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start"
              data-testid="button-inquiry"
            >
              <HelpCircle className="w-4 h-4 mr-3" />
              문의하기
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
