import { useState } from 'react';
import PhotoUploader from '../PhotoUploader';

export default function PhotoUploaderExample() {
  const [photos, setPhotos] = useState<string[]>([
    'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
  ]);

  return <PhotoUploader photos={photos} onPhotosChange={setPhotos} />;
}
