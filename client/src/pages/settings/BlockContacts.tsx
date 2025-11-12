import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, X, UserX } from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";

const phoneSchema = z.object({
  phone: z.string()
    .min(10, "올바른 전화번호를 입력해주세요")
    .max(11, "올바른 전화번호를 입력해주세요")
    .regex(/^[0-9]+$/, "숫자만 입력해주세요"),
});

type PhoneForm = z.infer<typeof phoneSchema>;

interface BlockedContact {
  id: string;
  phone: string;
  createdAt: Date;
}

export default function BlockContacts() {
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: blockedContacts = [], isLoading } = useQuery<BlockedContact[]>({
    queryKey: ["/api/blocked-contacts"],
  });

  const form = useForm<PhoneForm>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: "",
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: PhoneForm) => {
      return await apiRequest("POST", "/api/blocked-contacts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-contacts"] });
      toast({
        title: "차단 완료",
        description: "연락처가 차단 목록에 추가되었습니다.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "차단 실패",
        description: error.message || "연락처 차단에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/blocked-contacts/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-contacts"] });
      toast({
        title: "차단 해제",
        description: "연락처가 차단 목록에서 제거되었습니다.",
      });
      setDeleteId(null);
    },
    onError: (error: any) => {
      toast({
        title: "차단 해제 실패",
        description: error.message || "차단 해제에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PhoneForm) => {
    addMutation.mutate(data);
  };

  const formatPhone = (phone: string) => {
    if (phone.length === 11) {
      return `${phone.slice(0, 3)}-${phone.slice(3, 7)}-${phone.slice(7)}`;
    } else if (phone.length === 10) {
      return `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
    }
    return phone;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/settings">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold">지인 연락처 차단</h1>
        </div>

        <div className="bg-muted p-4 rounded-md space-y-2">
          <h3 className="font-medium flex items-center gap-2">
            <UserX className="w-4 h-4" />
            차단 기능 안내
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• 차단한 연락처의 사용자는 매칭에서 제외됩니다</li>
            <li>• 지인이나 아는 사람을 만나지 않도록 보호합니다</li>
            <li>• 상대방에게 차단 사실이 통보되지 않습니다</li>
            <li>• 언제든지 차단을 해제할 수 있습니다</li>
          </ul>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">연락처 차단하기</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>전화번호</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="01012345678 (하이픈 없이 입력)"
                          data-testid="input-block-phone"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        차단할 연락처를 하이픈(-) 없이 입력하세요
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={addMutation.isPending}
                  data-testid="button-add-block"
                >
                  {addMutation.isPending ? "추가 중..." : "차단 목록에 추가"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              차단 목록 ({blockedContacts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center text-muted-foreground py-8">로딩 중...</p>
            ) : blockedContacts.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                차단된 연락처가 없습니다
              </p>
            ) : (
              <div className="space-y-2">
                {blockedContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 rounded-md border"
                    data-testid={`blocked-contact-${contact.id}`}
                  >
                    <span className="font-medium">
                      {formatPhone(contact.phone)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(contact.id)}
                      data-testid={`button-unblock-${contact.id}`}
                    >
                      <X className="w-4 h-4 mr-1" />
                      차단 해제
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>차단 해제</AlertDialogTitle>
            <AlertDialogDescription>
              이 연락처의 차단을 해제하시겠습니까?
              차단을 해제하면 해당 사용자가 다시 매칭 대상에 포함됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unblock">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              data-testid="button-confirm-unblock"
            >
              차단 해제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
