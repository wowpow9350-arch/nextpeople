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
import { useAuth } from "@/lib/auth";
import { type User, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import PhotoUploader from "@/components/PhotoUploader";
import ValueSelector from "@/components/ValueSelector";
import InterestSelector from "@/components/InterestSelector";

const profileUpdateSchema = insertUserSchema.partial().omit({
  username: true,
  password: true,
  profileCompleted: true,
});

type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;

export default function Profile() {
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [photos, setPhotos] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [personalValues, setPersonalValues] = useState<string[]>([]);
  const [relationshipValues, setRelationshipValues] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      setLocation("/");
    }
  }, [authLoading, currentUser, setLocation]);

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/profile"],
    queryFn: async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) throw new Error("Failed to fetch profile");
      return response.json();
    },
    enabled: !!currentUser?.id,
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
      setPhotos(user.photos || []);
      setInterests(user.interests || []);
      setPersonalValues(user.personalValues || []);
      setRelationshipValues(user.relationshipValues || []);
    }
  }, [user, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileUpdateData) => {
      const { gender, ...updateData } = data;
      const payload = {
        ...updateData,
        photos,
        interests,
        personalValues,
        relationshipValues,
        height: updateData.height ? Number(updateData.height) : undefined,
      };
      return await apiRequest("PUT", "/api/profile/edit", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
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

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <h1 className="text-2xl font-semibold">프로필</h1>

        <Card>
          <CardHeader>
            <CardTitle>프로필 사진</CardTitle>
          </CardHeader>
          <CardContent>
            <PhotoUploader photos={photos} onPhotosChange={setPhotos} />
          </CardContent>
        </Card>

        <Card data-testid="card-profile-edit">
          <CardHeader>
            <CardTitle>프로필 정보</CardTitle>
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
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>관심사</CardTitle>
          </CardHeader>
          <CardContent>
            <InterestSelector
              selectedInterests={interests}
              onInterestsChange={setInterests}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>가치관</CardTitle>
            <p className="text-sm text-muted-foreground">나의 가치관을 알려주세요 (각 최대 6개)</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <ValueSelector
              selectedValues={personalValues}
              onValuesChange={setPersonalValues}
              options={[
                "성장과 발전",
                "안정과 평화",
                "자유와 독립성",
                "도전과 모험",
                "가족과 관계",
                "성공과 성취",
                "창의성과 표현",
                "정의와 공정",
                "재미와 즐거움",
                "배려와 공감",
              ]}
              maxSelection={6}
              title="개인 가치관"
              description="나에게 중요한 가치는 무엇인가요?"
            />

            <Separator />

            <ValueSelector
              selectedValues={relationshipValues}
              onValuesChange={setRelationshipValues}
              options={[
                "솔직한 대화",
                "함께하는 시간",
                "서로의 공간 존중",
                "신뢰와 믿음",
                "따뜻한 스킨십",
                "서프라이즈와 이벤트",
                "공통 관심사 공유",
                "서로의 성장 지원",
                "금전적 투명성",
                "갈등 해결 능력",
              ]}
              maxSelection={6}
              title="연애 가치관"
              description="연애에서 중요하게 생각하는 것은 무엇인가요?"
            />
          </CardContent>
        </Card>

        <div className="sticky bottom-0 bg-background p-4 border-t">
          <Button
            onClick={() => form.handleSubmit(onSubmit)()}
            disabled={updateMutation.isPending}
            className="w-full"
            data-testid="button-save-profile"
          >
            {updateMutation.isPending ? "저장 중..." : "저장"}
          </Button>
        </div>
      </div>
    </div>
  );
}
