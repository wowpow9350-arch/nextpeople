import { User } from "lucide-react";

interface GenderSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function GenderSelector({ value, onChange }: GenderSelectorProps) {
  const genders = [
    { value: "male", label: "남성", icon: "♂" },
    { value: "female", label: "여성", icon: "♀" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {genders.map((gender) => (
        <button
          key={gender.value}
          type="button"
          onClick={() => onChange(gender.value)}
          className={`
            h-14 rounded-lg border-2 flex items-center justify-center gap-2
            font-medium transition-all hover-elevate active-elevate-2
            ${
              value === gender.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-foreground"
            }
          `}
          data-testid={`button-gender-${gender.value}`}
        >
          <User className="w-5 h-5" />
          <span>{gender.label}</span>
        </button>
      ))}
    </div>
  );
}
