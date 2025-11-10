import { useState } from 'react';
import GenderSelector from '../GenderSelector';

export default function GenderSelectorExample() {
  const [gender, setGender] = useState('male');

  return <GenderSelector value={gender} onChange={setGender} />;
}
