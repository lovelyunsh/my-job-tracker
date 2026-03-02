"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  formatDate,
} from "@/lib/utils";
import {
  ArrowLeft,
  Plus,
  X,
  Save,
  ExternalLink,
  Check,
  Pencil,
  Upload,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";

const STATUSES = ["PREPARING", "APPLIED", "INTERVIEWING", "ACCEPTED", "REJECTED"];

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { status: authStatus } = useSession();
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [newQuestion, setNewQuestion] = useState("");
  const [newCharLimit, setNewCharLimit] = useState<number | null>(null);
  const [savingLetter, setSavingLetter] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const [editingRemarks, setEditingRemarks] = useState(false);
  const [savingRemarks, setSavingRemarks] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/login");
  }, [authStatus, router]);

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      const res = await fetch(`/api/applications/${id}`);
      if (!res.ok) {
        router.push("/");
        return;
      }
      const data = await res.json();
      setApplication(data);
      setRemarks(data.remarks || "");
      setEditForm({
        companyName: data.companyName,
        position: data.position,
        status: data.status,
        deadline: data.deadline?.split("T")[0] || "",
        salaryInfo: data.salaryInfo || "",
        jobPostingUrl: data.jobPostingUrl || "",
        jobPostingText: data.jobPostingText || "",
        interviewDate: data.interviewDate?.split("T")[0] || "",
        result: data.result || "",
        memo: data.memo || "",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setEditing(false);
    fetchApplication();
  };

  const handleStatusChange = async (newStatus: string) => {
    await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchApplication();
  };

  const addCoverLetter = async () => {
    if (!newQuestion.trim()) return;
    await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "dummy" }),
    });
    // Use direct prisma-level API through application update
    const res = await fetch(`/api/applications/${id}`);
    const current = await res.json();
    const maxOrder = Math.max(0, ...current.coverLetters.map((cl: any) => cl.sortOrder));

    // Create cover letter through a dedicated endpoint
    await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    // Actually we need a cover letter creation endpoint. Let's use a workaround.
    const createRes = await fetch("/api/cover-letters/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId: id,
        question: newQuestion,
        charLimit: newCharLimit,
        sortOrder: maxOrder + 1,
      }),
    });

    if (createRes.ok) {
      setNewQuestion("");
      setNewCharLimit(null);
      fetchApplication();
    }
  };

  const saveRemarks = async () => {
    setSavingRemarks(true);
    await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remarks }),
    });
    setSavingRemarks(false);
    setEditingRemarks(false);
    fetchApplication();
  };

  const uploadImage = async (file: File) => {
    setUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);
    await fetch(`/api/applications/${id}/images`, {
      method: "POST",
      body: formData,
    });
    setUploadingImage(false);
    fetchApplication();
  };

  const deleteImage = async (imageId: string) => {
    if (!confirm("이미지를 삭제하시겠습니까?")) return;
    await fetch(`/api/applications/${id}/images?imageId=${imageId}`, {
      method: "DELETE",
    });
    fetchApplication();
  };

  const deleteCoverLetter = async (clId: string) => {
    if (!confirm("이 자소서 항목을 삭제하시겠습니까?")) return;
    await fetch(`/api/cover-letters/${clId}`, { method: "DELETE" });
    fetchApplication();
  };

  const saveCoverLetterAnswer = async (clId: string, answer: string) => {
    setSavingLetter(clId);
    await fetch(`/api/cover-letters/${clId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    });
    setSavingLetter(null);
    fetchApplication();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (!application) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">{application.companyName}</h1>
              <p className="text-sm text-muted-foreground">
                {application.position}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil className="h-4 w-4 mr-1" />
                수정
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                  취소
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <Save className="h-4 w-4 mr-1" />
                  저장
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Status bar */}
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium mr-2">상태:</span>
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  application.status === s
                    ? STATUS_COLORS[s] + " ring-2 ring-offset-1 ring-current"
                    : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                }`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Application info */}
        <div className="bg-white rounded-lg border p-6 space-y-4">
          <h2 className="font-semibold text-lg">지원 정보</h2>

          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">회사명</label>
                <Input
                  value={editForm.companyName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, companyName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">포지션</label>
                <Input
                  value={editForm.position}
                  onChange={(e) =>
                    setEditForm({ ...editForm, position: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">마감일</label>
                <Input
                  type="date"
                  value={editForm.deadline}
                  onChange={(e) =>
                    setEditForm({ ...editForm, deadline: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">연봉 정보</label>
                <Input
                  value={editForm.salaryInfo}
                  onChange={(e) =>
                    setEditForm({ ...editForm, salaryInfo: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">면접 일정</label>
                <Input
                  type="date"
                  value={editForm.interviewDate}
                  onChange={(e) =>
                    setEditForm({ ...editForm, interviewDate: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">결과</label>
                <Input
                  value={editForm.result}
                  onChange={(e) =>
                    setEditForm({ ...editForm, result: e.target.value })
                  }
                />
              </div>
              <div className="col-span-full">
                <label className="block text-sm font-medium mb-1">채용공고 URL</label>
                <Input
                  type="url"
                  value={editForm.jobPostingUrl}
                  onChange={(e) =>
                    setEditForm({ ...editForm, jobPostingUrl: e.target.value })
                  }
                />
              </div>
              <div className="col-span-full">
                <label className="block text-sm font-medium mb-1">채용공고 원문</label>
                <Textarea
                  value={editForm.jobPostingText}
                  onChange={(e) =>
                    setEditForm({ ...editForm, jobPostingText: e.target.value })
                  }
                  rows={4}
                />
              </div>
              <div className="col-span-full">
                <label className="block text-sm font-medium mb-1">메모</label>
                <Textarea
                  value={editForm.memo}
                  onChange={(e) =>
                    setEditForm({ ...editForm, memo: e.target.value })
                  }
                  rows={2}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">마감일:</span>{" "}
                <span className="font-medium">{formatDate(application.deadline)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">연봉:</span>{" "}
                <span className="font-medium">{application.salaryInfo || "-"}</span>
              </div>
              <div>
                <span className="text-muted-foreground">면접 일정:</span>{" "}
                <span className="font-medium">
                  {formatDate(application.interviewDate)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">결과:</span>{" "}
                <span className="font-medium">{application.result || "-"}</span>
              </div>
              {application.jobPostingUrl && (
                <div className="col-span-full">
                  <span className="text-muted-foreground">채용공고:</span>{" "}
                  <a
                    href={application.jobPostingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    링크 <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              {application.jobPostingText && (
                <div className="col-span-full">
                  <span className="text-muted-foreground block mb-1">채용공고 원문:</span>
                  <pre className="whitespace-pre-wrap text-xs bg-muted/50 p-3 rounded-md max-h-48 overflow-y-auto">
                    {application.jobPostingText}
                  </pre>
                </div>
              )}
              {application.memo && (
                <div className="col-span-full">
                  <span className="text-muted-foreground">메모:</span>{" "}
                  <span>{application.memo}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cover Letters */}
        <div className="bg-white rounded-lg border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">
              자소서 항목{" "}
              <span className="text-sm font-normal text-muted-foreground">
                ({application.coverLetters?.filter((cl: any) => cl.isWritten).length || 0}/
                {application.coverLetters?.length || 0} 작성 완료)
              </span>
            </h2>
          </div>

          {application.coverLetters?.map((cl: any) => (
            <CoverLetterItem
              key={cl.id}
              coverLetter={cl}
              saving={savingLetter === cl.id}
              onSave={(answer) => saveCoverLetterAnswer(cl.id, answer)}
              onDelete={() => deleteCoverLetter(cl.id)}
            />
          ))}

          {/* Add new cover letter */}
          <div className="border-2 border-dashed rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">
              새 자소서 항목 추가
            </h3>
            <Textarea
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="자소서 질문을 입력하세요..."
              rows={2}
            />
            <div className="flex items-center gap-3">
              <Input
                type="number"
                value={newCharLimit || ""}
                onChange={(e) =>
                  setNewCharLimit(e.target.value ? parseInt(e.target.value) : null)
                }
                placeholder="글자수 제한"
                className="w-32"
              />
              <Button
                size="sm"
                onClick={addCoverLetter}
                disabled={!newQuestion.trim()}
              >
                <Plus className="h-4 w-4 mr-1" />
                추가
              </Button>
            </div>
          </div>
        </div>

        {/* 비고란 */}
        <div
          className="bg-white rounded-lg border p-6 space-y-4"
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
              if (items[i].type.startsWith("image/")) {
                e.preventDefault();
                const file = items[i].getAsFile();
                if (file) uploadImage(file);
                return;
              }
            }
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              비고
            </h2>
          </div>

          {/* 메모 */}
          <div className="space-y-2">
            {editingRemarks ? (
              <div className="space-y-2">
                <Textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="메모를 입력하세요..."
                  rows={3}
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRemarks(application.remarks || "");
                      setEditingRemarks(false);
                    }}
                  >
                    취소
                  </Button>
                  <Button size="sm" onClick={saveRemarks} disabled={savingRemarks}>
                    {savingRemarks ? "저장 중..." : "저장"}
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setEditingRemarks(true)}
                className="min-h-[40px] p-3 rounded-md bg-muted/30 text-sm cursor-pointer hover:bg-muted/50 transition-colors"
              >
                {application.remarks || (
                  <span className="text-muted-foreground">클릭하여 메모 추가...</span>
                )}
              </div>
            )}
          </div>

          {/* 이미지 업로드 */}
          <div className="space-y-3">
            <label className="flex items-center justify-center border-2 border-dashed rounded-lg p-4 cursor-pointer hover:bg-muted/30 transition-colors">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(file);
                  e.target.value = "";
                }}
                disabled={uploadingImage}
              />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Upload className="h-4 w-4" />
                {uploadingImage ? "업로드 중..." : "이미지 추가 (클릭, 파일 선택, 또는 Ctrl+V)"}
              </div>
            </label>

            {/* 업로드된 이미지 목록 */}
            {application.images?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {application.images.map((img: any) => (
                  <div key={img.id} className="relative group border rounded-lg overflow-hidden">
                    <img
                      src={`/uploads/${img.filename}`}
                      alt={img.originalName}
                      className="w-full h-auto cursor-pointer"
                      onClick={() => window.open(`/uploads/${img.filename}`, "_blank")}
                    />
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => deleteImage(img.id)}
                        className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="px-2 py-1 text-xs text-muted-foreground truncate">
                      {img.originalName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function CoverLetterItem({
  coverLetter,
  saving,
  onSave,
  onDelete,
}: {
  coverLetter: any;
  saving: boolean;
  onSave: (answer: string) => void;
  onDelete: () => void;
}) {
  const [editingAnswer, setEditingAnswer] = useState(false);
  const [answer, setAnswer] = useState(coverLetter.answer || "");

  const charCount = answer.length;
  const isOverLimit = coverLetter.charLimit && charCount > coverLetter.charLimit;

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {coverLetter.isWritten ? (
              <Badge className="bg-green-100 text-green-800">
                <Check className="h-3 w-3 mr-1" />
                작성 완료
              </Badge>
            ) : (
              <Badge variant="secondary">미작성</Badge>
            )}
            {coverLetter.charLimit && (
              <span className="text-xs text-muted-foreground">
                {coverLetter.charLimit}자 제한
              </span>
            )}
          </div>
          <p className="text-sm font-medium">{coverLetter.question}</p>
        </div>
        <button
          onClick={onDelete}
          className="text-muted-foreground hover:text-destructive"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {editingAnswer || !coverLetter.isWritten ? (
        <div className="space-y-2">
          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="답변을 작성하세요..."
            rows={6}
            className={isOverLimit ? "border-red-300" : ""}
          />
          <div className="flex items-center justify-between">
            <span
              className={`text-xs ${isOverLimit ? "text-red-600 font-medium" : "text-muted-foreground"}`}
            >
              {charCount}
              {coverLetter.charLimit ? `/${coverLetter.charLimit}` : ""}자
            </span>
            <div className="flex gap-2">
              {coverLetter.isWritten && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAnswer(coverLetter.answer || "");
                    setEditingAnswer(false);
                  }}
                >
                  취소
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => {
                  onSave(answer);
                  setEditingAnswer(false);
                }}
                disabled={saving}
              >
                {saving ? "저장 중..." : "저장"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <pre className="whitespace-pre-wrap text-sm bg-muted/30 p-3 rounded-md">
            {coverLetter.answer}
          </pre>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">
              {coverLetter.answer?.length || 0}
              {coverLetter.charLimit ? `/${coverLetter.charLimit}` : ""}자
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingAnswer(true)}
            >
              <Pencil className="h-3 w-3 mr-1" />
              수정
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
