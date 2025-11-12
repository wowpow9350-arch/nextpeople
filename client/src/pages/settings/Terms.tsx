import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Link href="/settings">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold">서비스 이용약관</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-6">
            <section>
              <h2 className="text-lg font-semibold mb-3">제1조 (목적)</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                본 약관은 데이팅 앱 서비스(이하 "서비스")의 이용과 관련하여 
                회사와 회원 간의 권리, 의무 및 책임사항, 기타 필요한 사항을 
                규정함을 목적으로 합니다.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제2조 (정의)</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>1. "서비스"란 회원이 이용할 수 있는 데이팅 플랫폼을 말합니다.</p>
                <p>2. "회원"이란 본 약관에 동의하고 서비스를 이용하는 자를 말합니다.</p>
                <p>3. "매칭"이란 서비스를 통해 회원 간 상호 관심을 표시하는 것을 말합니다.</p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제3조 (약관의 효력 및 변경)</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  1. 본 약관은 서비스를 이용하고자 하는 모든 회원에 대하여 그 효력을 발생합니다.
                </p>
                <p>
                  2. 회사는 필요한 경우 관련 법령을 위배하지 않는 범위에서 본 약관을 
                  개정할 수 있으며, 개정된 약관은 공지 후 7일 이후부터 효력이 발생합니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제4조 (회원가입)</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  1. 회원가입은 이용자가 본 약관에 동의하고 회사가 정한 절차에 따라 
                  가입신청을 완료함으로써 이루어집니다.
                </p>
                <p>
                  2. 회사는 다음 각 호에 해당하는 경우 회원가입을 거부할 수 있습니다.
                </p>
                <ul className="ml-4 space-y-1">
                  <li>- 실명이 아니거나 타인의 정보를 이용한 경우</li>
                  <li>- 허위 정보를 기재한 경우</li>
                  <li>- 만 19세 미만인 경우</li>
                  <li>- 기타 회사가 정한 이용 요건을 충족하지 못한 경우</li>
                </ul>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제5조 (개인정보 보호)</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                회사는 관련 법령이 정하는 바에 따라 회원의 개인정보를 보호하기 위해 
                노력합니다. 개인정보의 보호 및 사용에 대해서는 관련 법령 및 
                회사의 개인정보처리방침이 적용됩니다.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제6조 (회원의 의무)</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>회원은 다음 각 호의 행위를 하여서는 안 됩니다.</p>
                <ul className="ml-4 space-y-1">
                  <li>- 타인의 정보를 도용하는 행위</li>
                  <li>- 음란물, 불법 정보 등을 게시하는 행위</li>
                  <li>- 다른 회원을 괴롭히거나 명예를 손상시키는 행위</li>
                  <li>- 서비스의 정상적인 운영을 방해하는 행위</li>
                  <li>- 상업적 목적으로 서비스를 이용하는 행위</li>
                </ul>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제7조 (서비스의 중단)</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                회사는 시스템 점검, 보수, 교체 등 불가피한 사유로 서비스를 일시 중단할 수 있으며, 
                이 경우 사전에 공지합니다. 다만, 긴급한 경우에는 사후에 공지할 수 있습니다.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제8조 (면책조항)</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  1. 회사는 천재지변, 전쟁, 기타 불가항력적 사유로 인해 서비스를 
                  제공할 수 없는 경우 책임이 면제됩니다.
                </p>
                <p>
                  2. 회사는 회원 간의 매칭 및 만남에서 발생하는 문제에 대해 
                  책임을 지지 않습니다.
                </p>
                <p>
                  3. 회사는 회원이 게시한 정보의 정확성, 신뢰성에 대해 
                  책임을 지지 않습니다.
                </p>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-lg font-semibold mb-3">제9조 (분쟁 해결)</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                본 약관과 관련하여 분쟁이 발생한 경우, 회사와 회원은 
                상호 협의하여 원만히 해결하도록 노력합니다. 
                협의가 이루어지지 않을 경우 관할 법원은 회사의 본사 소재지를 관할하는 
                법원으로 합니다.
              </p>
            </section>

            <div className="pt-4">
              <p className="text-sm text-muted-foreground text-center">
                시행일자: 2024년 1월 1일
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
