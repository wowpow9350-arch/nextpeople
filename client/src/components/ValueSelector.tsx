import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface ValueSelectorProps {
  selectedValues: string[];
  onValuesChange: (values: string[]) => void;
  options: string[];
  maxSelection?: number;
  title: string;
  description?: string;
}

export default function ValueSelector({
  selectedValues,
  onValuesChange,
  options,
  maxSelection = 6,
  title,
  description,
}: ValueSelectorProps) {
  const toggleValue = (value: string) => {
    if (selectedValues.includes(value)) {
      onValuesChange(selectedValues.filter((v) => v !== value));
    } else {
      if (selectedValues.length < maxSelection) {
        onValuesChange([...selectedValues, value]);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-medium text-sm">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {selectedValues.length}/{maxSelection}개 선택됨
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selectedValues.includes(option);
          const isDisabled = !isSelected && selectedValues.length >= maxSelection;
          
          return (
            <Badge
              key={option}
              variant={isSelected ? "default" : "outline"}
              className={`cursor-pointer text-sm px-3 py-1.5 ${
                isDisabled ? "opacity-50 cursor-not-allowed" : "hover-elevate"
              }`}
              onClick={() => !isDisabled && toggleValue(option)}
              data-testid={`badge-value-${option}`}
            >
              {option}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}
