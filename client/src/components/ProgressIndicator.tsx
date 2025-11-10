import { Check } from "lucide-react";

interface ProgressIndicatorProps {
  totalSteps: number;
  currentStep: number;
}

export default function ProgressIndicator({ totalSteps, currentStep }: ProgressIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8" data-testid="progress-indicator">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const step = index + 1;
        const isCompleted = step < currentStep;
        const isCurrent = step === currentStep;
        
        return (
          <div key={step} className="flex items-center">
            <div
              className={`
                flex items-center justify-center w-8 h-8 rounded-full transition-all
                ${isCompleted ? "bg-primary text-primary-foreground" : ""}
                ${isCurrent ? "bg-primary text-primary-foreground ring-4 ring-primary/20" : ""}
                ${!isCompleted && !isCurrent ? "bg-muted text-muted-foreground" : ""}
              `}
              data-testid={`progress-step-${step}`}
            >
              {isCompleted ? (
                <Check className="w-4 h-4" />
              ) : (
                <span className="text-sm font-medium">{step}</span>
              )}
            </div>
            {index < totalSteps - 1 && (
              <div
                className={`w-8 h-0.5 mx-1 ${
                  isCompleted ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
