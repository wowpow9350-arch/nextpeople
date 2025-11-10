import { useState } from 'react';
import InterestSelector from '../InterestSelector';

export default function InterestSelectorExample() {
  const [interests, setInterests] = useState(['운동', '영화']);

  return <InterestSelector selectedInterests={interests} onInterestsChange={setInterests} />;
}
