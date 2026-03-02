"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, X } from "lucide-react";
import Link from "next/link";

interface CoverLetterInput {
  question: string;
  charLimit: number | null;
}

export default function NewApplicationPage() {
  const router = useRouter();
  const { status } = useSession();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    companyName: "",
    position: "",
    deadline: "",
    salaryInfo: "",
    jobPostingUrl: "",
    jobPostingText: "",
    memo: "",
  });

  const [coverLetters, setCoverLetters] = useState<CoverLetterInput[]>([]);

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  const addCoverLetter = () => {
    setCoverLetters([...coverLetters, { question: "", charLimit: null }]);
  };

  const removeCoverLetter = (index: number) => {
    setCoverLetters(coverLetters.filter((_, i) => i !== index));
  };

  const updateCoverLetter = (index: number, field: string, value: any) => {
    setCoverLetters(
      coverLetters.map((cl, i) =>
        i === index ? { ...cl, [field]: value } : cl
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          coverLetters: coverLetters.filter((cl) => cl.question.trim()),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/applications/${data.id}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">새 채용 지원 등록</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg border p-6 space-y-4">
            <h2 className="font-semibold text-lg">기본 정보</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  회사명 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.companyName}
                  onChange={(e) =>
                    setForm({ ...form, companyName: e.target.value })
                  }
                  placeholder="회사명"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  포지션 <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.position}
                  onChange={(e) =>
                    setForm({ ...form, position: e.target.value })
                  }
                  placeholder="포지션"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">마감일</label>
                <Input
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  연봉 정보
                </label>
                <Input
                  value={form.salaryInfo}
                  onChange={(e) =>
                    setForm({ ...form, salaryInfo: e.target.value })
                  }
                  placeholder="예: 5,000만원~6,000만원"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                채용공고 URL
              </label>
              <Input
                type="url"
                value={form.jobPostingUrl}
                onChange={(e) =>
                  setForm({ ...form, jobPostingUrl: e.target.value })
                }
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                채용공고 원문
              </label>
              <Textarea
                value={form.jobPostingText}
                onChange={(e) =>
                  setForm({ ...form, jobPostingText: e.target.value })
                }
                placeholder="채용공고 내용을 붙여넣기..."
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">메모</label>
              <Textarea
                value={form.memo}
                onChange={(e) => setForm({ ...form, memo: e.target.value })}
                placeholder="메모..."
                rows={2}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">자소서 항목</h2>
              <Button type="button" variant="outline" size="sm" onClick={addCoverLetter}>
                <Plus className="h-4 w-4 mr-1" />
                항목 추가
              </Button>
            </div>

            {coverLetters.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                자소서 항목이 없습니다. &quot;항목 추가&quot; 버튼을 눌러 추가하세요.
              </p>
            )}

            {coverLetters.map((cl, index) => (
              <div
                key={index}
                className="border rounded-lg p-4 space-y-3 relative"
              >
                <button
                  type="button"
                  onClick={() => removeCoverLetter(index)}
                  className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    질문 {index + 1}
                  </label>
                  <Textarea
                    value={cl.question}
                    onChange={(e) =>
                      updateCoverLetter(index, "question", e.target.value)
                    }
                    placeholder="자소서 질문을 입력하세요..."
                    rows={2}
                  />
                </div>
                <div className="w-40">
                  <label className="block text-sm font-medium mb-1">
                    글자수 제한
                  </label>
                  <Input
                    type="number"
                    value={cl.charLimit || ""}
                    onChange={(e) =>
                      updateCoverLetter(
                        index,
                        "charLimit",
                        e.target.value ? parseInt(e.target.value) : null
                      )
                    }
                    placeholder="예: 500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-end">
            <Link href="/">
              <Button type="button" variant="outline">
                취소
              </Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? "등록 중..." : "등록"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
