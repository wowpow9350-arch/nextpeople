import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Star, Zap, MessageCircle } from "lucide-react";
import { type User } from "@shared/schema";

interface RatingModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  onSubmit: (rating: number, interestType: "direct" | "manner") => void;
}

export function RatingModal({ open, onClose, user, onSubmit }: RatingModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleSubmit = (interestType: "direct" | "manner") => {
    if (rating === 0) {
      return;
    }
    onSubmit(rating, interestType);
    setRating(0);
    setHoveredRating(0);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-rating">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                <Star className="w-8 h-8 text-white fill-white" />
              </div>
              <span className="text-foreground">프로필 심사 결과</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              회원들의 평가에서 높은 점수를 받아
            </p>
            <p className="text-sm text-muted-foreground">
              매력을 인증했습니다.
            </p>
          </div>

          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
                data-testid={`button-star-${star}`}
              >
                <Star
                  className={`w-12 h-12 transition-colors ${
                    star <= (hoveredRating || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-none text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-muted-foreground">
            높은 평가를 하면 상대방이 나를 볼 수 있어요!
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => handleSubmit("direct")}
              disabled={rating === 0}
              className="bg-orange-500 hover:bg-orange-600 text-white h-12 text-base font-semibold"
              data-testid="button-direct-interest"
            >
              <Zap className="w-4 h-4 mr-2" />
              직진 호감
            </Button>
            <Button
              onClick={() => handleSubmit("manner")}
              disabled={rating === 0}
              className="bg-yellow-500 hover:bg-yellow-600 text-white h-12 text-base font-semibold"
              data-testid="button-manner-interest"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              매너 호감
            </Button>
          </div>

          <div className="border-t pt-4">
            <div className="text-sm font-semibold mb-3">Profile & Interview</div>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">나이 </span>
                  <span className="font-medium">{user.birthDate ? new Date().getFullYear() - new Date(user.birthDate).getFullYear() : "-"}세</span>
                </div>
                <div>
                  <span className="text-muted-foreground">활동 </span>
                  <span className="font-medium">{user.job || "-"}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">직업 </span>
                  <span className="font-medium">{user.job || "-"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">거주 </span>
                  <span className="font-medium">{user.job || "-"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
