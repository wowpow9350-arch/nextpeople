import ProgressIndicator from '../ProgressIndicator';

export default function ProgressIndicatorExample() {
  return (
    <div className="space-y-8">
      <ProgressIndicator totalSteps={5} currentStep={1} />
      <ProgressIndicator totalSteps={5} currentStep={3} />
      <ProgressIndicator totalSteps={5} currentStep={5} />
    </div>
  );
}
