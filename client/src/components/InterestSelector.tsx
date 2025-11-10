import { Badge } from "@/components/ui/badge";

interface InterestSelectorProps {
  selectedInterests: string[];
  onInterestsChange: (interests: string[]) => void;
}

const AVAILABLE_INTERESTS = [
  "운동", "음악", "영화", "여행", "요리", "독서",
  "게임", "사진", "맛집", "반려동물", "드라이브", "전시회",
  "카페", "술", "춤", "패션", "공연", "아웃도어"
];

export default function InterestSelector({ selectedInterests, onInterestsChange }: InterestSelectorProps) {
  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      onInterestsChange(selectedInterests.filter(i => i !== interest));
    } else {
      if (selectedInterests.length < 5) {
        onInterestsChange([...selectedInterests, interest]);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {AVAILABLE_INTERESTS.map((interest) => {
          const isSelected = selectedInterests.includes(interest);
          return (
            <Badge
              key={interest}
              variant={isSelected ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => toggleInterest(interest)}
              data-testid={`interest-${interest}`}
            >
              {interest}
            </Badge>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        최대 5개까지 선택 가능 ({selectedInterests.length}/5)
      </p>
    </div>
  );
}
