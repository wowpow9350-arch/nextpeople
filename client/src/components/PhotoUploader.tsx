import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PhotoUploaderProps {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  maxPhotos?: number;
}

export default function PhotoUploader({ photos, onPhotosChange, maxPhotos = 6 }: PhotoUploaderProps) {
  const handleAddPhoto = () => {
    console.log("Opening photo picker");
    const newPhoto = `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`;
    if (photos.length < maxPhotos) {
      onPhotosChange([...photos, newPhoto]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {photos.map((photo, index) => (
        <div
          key={index}
          className="relative aspect-square rounded-lg overflow-hidden bg-muted group"
          data-testid={`photo-${index}`}
        >
          <img
            src={photo}
            alt={`Profile ${index + 1}`}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => handleRemovePhoto(index)}
            className="absolute top-2 right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`button-remove-photo-${index}`}
          >
            <X className="w-4 h-4" />
          </button>
          {index === 0 && (
            <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded">
              메인
            </div>
          )}
        </div>
      ))}
      
      {photos.length < maxPhotos && (
        <button
          type="button"
          onClick={handleAddPhoto}
          className="aspect-square rounded-lg border-2 border-dashed border-border hover-elevate active-elevate-2 flex flex-col items-center justify-center gap-2 text-muted-foreground"
          data-testid="button-add-photo"
        >
          <Plus className="w-6 h-6" />
          <span className="text-xs">사진 추가</span>
        </button>
      )}
    </div>
  );
}
