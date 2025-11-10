import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft } from "lucide-react";
import ProgressIndicator from "@/components/ProgressIndicator";
import PhotoUploader from "@/components/PhotoUploader";
import InterestSelector from "@/components/InterestSelector";

export default function ProfileSetup() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  
  const [photos, setPhotos] = useState<string[]>([]);
  
  const [bio, setBio] = useState("");
  const [job, setJob] = useState("");
  const [education, setEducation] = useState("");
  const [height, setHeight] = useState("");
  
  const [interests, setInterests] = useState<string[]>([]);
  
  const [mbti, setMbti] = useState("");
  const [religion, setReligion] = useState("");
  const [drinking, setDrinking] = useState("");
  const [smoking, setSmoking] = useState("");

  const handleNext = () => {
    console.log("Moving to step", step + 1);
    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    console.log("Profile setup complete!");
    setLocation("/main");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-4 mb-4">
            {step > 1 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="h-10 w-10"
                data-testid="button-back"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            )}
            <div className="flex-1">
              <CardTitle className="text-2xl font-semibold">
                {step === 1 && "프로필 사진"}
                {step === 2 && "기본 정보"}
                {step === 3 && "관심사"}
                {step === 4 && "라이프스타일"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "매력적인 사진을 올려주세요"}
                {step === 2 && "나를 소개해주세요"}
                {step === 3 && "취미와 관심사를 선택해주세요"}
                {step === 4 && "라이프스타일을 알려주세요"}
              </CardDescription>
            </div>
          </div>
          <ProgressIndicator totalSteps={4} currentStep={step} />
        </CardHeader>
        
        <CardContent>
          {step === 1 && (
            <div className="space-y-6">
              <PhotoUploader photos={photos} onPhotosChange={setPhotos} />
              
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>사진 등록 팁:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>얼굴이 잘 보이는 사진을 선택하세요</li>
                  <li>최소 2장 이상 등록해주세요</li>
                  <li>첫 번째 사진이 메인 프로필이 됩니다</li>
                </ul>
              </div>

              <Button
                onClick={handleNext}
                disabled={photos.length < 2}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="bio">자기소개</Label>
                <Textarea
                  id="bio"
                  placeholder="나를 표현하는 한 줄 소개를 작성해주세요"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="resize-none h-24"
                  maxLength={150}
                  data-testid="input-bio"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {bio.length}/150
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height">키 (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    placeholder="170"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="h-12"
                    data-testid="input-height"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="job">직업</Label>
                  <Input
                    id="job"
                    type="text"
                    placeholder="직업"
                    value={job}
                    onChange={(e) => setJob(e.target.value)}
                    className="h-12"
                    data-testid="input-job"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">학력</Label>
                <Select value={education} onValueChange={setEducation}>
                  <SelectTrigger className="h-12" data-testid="select-education">
                    <SelectValue placeholder="최종 학력을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high_school">고등학교 졸업</SelectItem>
                    <SelectItem value="college">대학교 재학</SelectItem>
                    <SelectItem value="bachelor">대학교 졸업</SelectItem>
                    <SelectItem value="master">대학원 재학/졸업</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleNext}
                disabled={!bio || !height || !job || !education}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>관심사</Label>
                <InterestSelector
                  selectedInterests={interests}
                  onInterestsChange={setInterests}
                />
              </div>

              <Button
                onClick={handleNext}
                disabled={interests.length === 0}
                className="w-full h-12"
                data-testid="button-next"
              >
                다음
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="mbti">MBTI</Label>
                <Select value={mbti} onValueChange={setMbti}>
                  <SelectTrigger className="h-12" data-testid="select-mbti">
                    <SelectValue placeholder="MBTI를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ISTJ">ISTJ</SelectItem>
                    <SelectItem value="ISFJ">ISFJ</SelectItem>
                    <SelectItem value="INFJ">INFJ</SelectItem>
                    <SelectItem value="INTJ">INTJ</SelectItem>
                    <SelectItem value="ISTP">ISTP</SelectItem>
                    <SelectItem value="ISFP">ISFP</SelectItem>
                    <SelectItem value="INFP">INFP</SelectItem>
                    <SelectItem value="INTP">INTP</SelectItem>
                    <SelectItem value="ESTP">ESTP</SelectItem>
                    <SelectItem value="ESFP">ESFP</SelectItem>
                    <SelectItem value="ENFP">ENFP</SelectItem>
                    <SelectItem value="ENTP">ENTP</SelectItem>
                    <SelectItem value="ESTJ">ESTJ</SelectItem>
                    <SelectItem value="ESFJ">ESFJ</SelectItem>
                    <SelectItem value="ENFJ">ENFJ</SelectItem>
                    <SelectItem value="ENTJ">ENTJ</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="religion">종교</Label>
                <Select value={religion} onValueChange={setReligion}>
                  <SelectTrigger className="h-12" data-testid="select-religion">
                    <SelectValue placeholder="종교를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">무교</SelectItem>
                    <SelectItem value="buddhism">불교</SelectItem>
                    <SelectItem value="christianity">기독교</SelectItem>
                    <SelectItem value="catholicism">천주교</SelectItem>
                    <SelectItem value="other">기타</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drinking">음주</Label>
                  <Select value={drinking} onValueChange={setDrinking}>
                    <SelectTrigger className="h-12" data-testid="select-drinking">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">안함</SelectItem>
                      <SelectItem value="sometimes">가끔</SelectItem>
                      <SelectItem value="often">자주</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smoking">흡연</Label>
                  <Select value={smoking} onValueChange={setSmoking}>
                    <SelectTrigger className="h-12" data-testid="select-smoking">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">안함</SelectItem>
                      <SelectItem value="sometimes">가끔</SelectItem>
                      <SelectItem value="often">자주</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleComplete}
                disabled={!mbti || !religion || !drinking || !smoking}
                className="w-full h-12"
                data-testid="button-complete"
              >
                프로필 완성하기
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
