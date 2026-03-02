"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  GraduationCap,
  Award,
  BookOpen,
  Briefcase,
  Code,
  Trophy,
  User,
  Shield,
  Globe,
  FolderKanban,
} from "lucide-react";

const TABS = [
  { key: "basicInfo", label: "기본정보", icon: User },
  { key: "educations", label: "학력", icon: GraduationCap },
  { key: "careers", label: "경력", icon: Briefcase },
  { key: "projects", label: "프로젝트", icon: FolderKanban },
  { key: "certifications", label: "자격증", icon: Award },
  { key: "trainings", label: "교육", icon: BookOpen },
  { key: "skills", label: "스킬", icon: Code },
  { key: "languages", label: "어학", icon: Globe },
  { key: "awards", label: "수상", icon: Trophy },
  { key: "military", label: "병역", icon: Shield },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function ProfilePage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("basicInfo");
  const [data, setData] = useState<Record<string, any>>({
    basicInfo: null,
    militaryService: null,
    educations: [],
    certifications: [],
    trainings: [],
    careers: [],
    skills: [],
    languages: [],
    projects: [],
    awards: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/login");
  }, [authStatus, router]);

  useEffect(() => {
    if (authStatus === "authenticated") fetchAll();
  }, [authStatus]);

  const fetchAll = async () => {
    try {
      const res = await fetch("/api/profile");
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (category: string, body: any) => {
    const res = await fetch(`/api/profile/${category}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) fetchAll();
  };

  const handleUpdate = async (category: string, id: string, body: any) => {
    const res = await fetch(`/api/profile/${category}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) fetchAll();
  };

  const handleDelete = async (category: string, id: string) => {
    if (!confirm("삭제하시겠습니까?")) return;
    const res = await fetch(`/api/profile/${category}/${id}`, {
      method: "DELETE",
    });
    if (res.ok) fetchAll();
  };

  const handleUpsert = async (endpoint: string, body: any) => {
    const res = await fetch(`/api/profile/${endpoint}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) fetchAll();
  };

  if (authStatus === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (authStatus === "unauthenticated") return null;

  const getCount = (key: TabKey): number | null => {
    if (key === "basicInfo" || key === "military") return null;
    const val = data[key === "languages" ? "languages" : key];
    return Array.isArray(val) ? val.length : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">내 정보</h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto bg-white rounded-lg border p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = getCount(tab.key);
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {count !== null && count > 0 && (
                  <span
                    className={`text-xs ml-1 px-1.5 py-0.5 rounded-full ${
                      activeTab === tab.key
                        ? "bg-white/20"
                        : "bg-muted-foreground/10"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Section content */}
        {activeTab === "basicInfo" && (
          <BasicInfoSection
            item={data.basicInfo}
            onSave={(body) => handleUpsert("basic-info", body)}
          />
        )}
        {activeTab === "educations" && (
          <EducationSection
            items={data.educations}
            onCreate={(body) => handleCreate("educations", body)}
            onUpdate={(id, body) => handleUpdate("educations", id, body)}
            onDelete={(id) => handleDelete("educations", id)}
          />
        )}
        {activeTab === "careers" && (
          <CareerSection
            items={data.careers}
            onCreate={(body) => handleCreate("careers", body)}
            onUpdate={(id, body) => handleUpdate("careers", id, body)}
            onDelete={(id) => handleDelete("careers", id)}
          />
        )}
        {activeTab === "projects" && (
          <ProjectSection
            items={data.projects}
            careers={data.careers}
            onCreate={(body) => handleCreate("projects", body)}
            onUpdate={(id, body) => handleUpdate("projects", id, body)}
            onDelete={(id) => handleDelete("projects", id)}
          />
        )}
        {activeTab === "certifications" && (
          <CertificationSection
            items={data.certifications}
            onCreate={(body) => handleCreate("certifications", body)}
            onUpdate={(id, body) => handleUpdate("certifications", id, body)}
            onDelete={(id) => handleDelete("certifications", id)}
          />
        )}
        {activeTab === "trainings" && (
          <TrainingSection
            items={data.trainings}
            onCreate={(body) => handleCreate("trainings", body)}
            onUpdate={(id, body) => handleUpdate("trainings", id, body)}
            onDelete={(id) => handleDelete("trainings", id)}
          />
        )}
        {activeTab === "skills" && (
          <SkillSection
            items={data.skills}
            onCreate={(body) => handleCreate("skills", body)}
            onUpdate={(id, body) => handleUpdate("skills", id, body)}
            onDelete={(id) => handleDelete("skills", id)}
          />
        )}
        {activeTab === "languages" && (
          <LanguageSection
            items={data.languages}
            onCreate={(body) => handleCreate("languages", body)}
            onUpdate={(id, body) => handleUpdate("languages", id, body)}
            onDelete={(id) => handleDelete("languages", id)}
          />
        )}
        {activeTab === "awards" && (
          <AwardSection
            items={data.awards}
            onCreate={(body) => handleCreate("awards", body)}
            onUpdate={(id, body) => handleUpdate("awards", id, body)}
            onDelete={(id) => handleDelete("awards", id)}
          />
        )}
        {activeTab === "military" && (
          <MilitarySection
            item={data.militaryService}
            onSave={(body) => handleUpsert("military", body)}
          />
        )}
      </main>
    </div>
  );
}

// ─── Section Props ───────────────────────────────────────────────
interface SectionProps {
  items: any[];
  onCreate: (body: any) => Promise<void>;
  onUpdate: (id: string, body: any) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface SingleSectionProps {
  item: any;
  onSave: (body: any) => Promise<void>;
}

// ─── BasicInfo Section ──────────────────────────────────────────
function BasicInfoSection({ item, onSave }: SingleSectionProps) {
  const empty = { name: "", birthDate: "", phone: "", email: "", address: "", githubUrl: "", blogUrl: "", portfolioUrl: "", summary: "" };
  const [form, setForm] = useState(empty);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name || "",
        birthDate: item.birthDate || "",
        phone: item.phone || "",
        email: item.email || "",
        address: item.address || "",
        githubUrl: item.githubUrl || "",
        blogUrl: item.blogUrl || "",
        portfolioUrl: item.portfolioUrl || "",
        summary: item.summary || "",
      });
    }
  }, [item]);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setDirty(true);
  };

  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">이름 *</label>
          <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="홍길동" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">생년월일</label>
          <Input value={form.birthDate} onChange={(e) => update("birthDate", e.target.value)} placeholder="1995.01.01" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">연락처</label>
          <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="010-1234-5678" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">이메일</label>
          <Input value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="email@example.com" />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-muted-foreground">주소</label>
          <Input value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="서울시 강남구" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">GitHub</label>
          <Input value={form.githubUrl} onChange={(e) => update("githubUrl", e.target.value)} placeholder="https://github.com/username" />
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">블로그</label>
          <Input value={form.blogUrl} onChange={(e) => update("blogUrl", e.target.value)} placeholder="https://blog.example.com" />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-muted-foreground">포트폴리오</label>
          <Input value={form.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} placeholder="https://portfolio.example.com" />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-muted-foreground">한줄 자기소개</label>
          <Textarea value={form.summary} onChange={(e) => update("summary", e.target.value)} placeholder="간단한 자기소개를 입력하세요" rows={2} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button disabled={!dirty || !form.name.trim()} onClick={() => { onSave(form); setDirty(false); }}>
          <Save className="h-4 w-4 mr-1" />저장
        </Button>
      </div>
    </div>
  );
}

// ─── Military Section ───────────────────────────────────────────
function MilitarySection({ item, onSave }: SingleSectionProps) {
  const empty = { serviceType: "해당없음", branch: "", startDate: "", endDate: "", rank: "", note: "" };
  const [form, setForm] = useState(empty);
  const [dirty, setDirty] = useState(false);

  const serviceTypes = ["군필", "미필", "면제", "해당없음"];
  const branches = ["육군", "해군", "공군", "해병대", "의무경찰", "사회복무요원", "기타"];

  useEffect(() => {
    if (item) {
      setForm({
        serviceType: item.serviceType || "해당없음",
        branch: item.branch || "",
        startDate: item.startDate || "",
        endDate: item.endDate || "",
        rank: item.rank || "",
        note: item.note || "",
      });
    }
  }, [item]);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setDirty(true);
  };

  const showDetails = form.serviceType === "군필";

  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">복무 구분 *</label>
          <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.serviceType} onChange={(e) => update("serviceType", e.target.value)}>
            {serviceTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        {showDetails && (
          <>
            <div>
              <label className="text-sm font-medium text-muted-foreground">군별</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.branch} onChange={(e) => update("branch", e.target.value)}>
                <option value="">선택</option>
                {branches.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">입대일</label>
              <Input value={form.startDate} onChange={(e) => update("startDate", e.target.value)} placeholder="2015.01" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">전역일</label>
              <Input value={form.endDate} onChange={(e) => update("endDate", e.target.value)} placeholder="2016.10" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">전역 계급</label>
              <Input value={form.rank} onChange={(e) => update("rank", e.target.value)} placeholder="병장" />
            </div>
          </>
        )}
        <div className={showDetails ? "" : "md:col-span-2"}>
          <label className="text-sm font-medium text-muted-foreground">비고</label>
          <Input value={form.note} onChange={(e) => update("note", e.target.value)} placeholder="비고" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button disabled={!dirty} onClick={() => { onSave(form); setDirty(false); }}>
          <Save className="h-4 w-4 mr-1" />저장
        </Button>
      </div>
    </div>
  );
}

// ─── Education Section ───────────────────────────────────────────
function EducationSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { schoolType: "대학교", schoolName: "", major: "", startDate: "", endDate: "", status: "졸업", gpa: "", note: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const schoolTypes = ["고등학교", "대학교", "대학원", "기타"];
  const statusOptions = ["졸업", "재학", "중퇴", "휴학"];

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={editForm.schoolType} onChange={(e) => setEditForm({ ...editForm, schoolType: e.target.value })}>
                {schoolTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <Input placeholder="학교명" value={editForm.schoolName} onChange={(e) => setEditForm({ ...editForm, schoolName: e.target.value })} />
              <Input placeholder="전공" value={editForm.major || ""} onChange={(e) => setEditForm({ ...editForm, major: e.target.value })} />
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={editForm.status || ""} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                <option value="">상태</option>
                {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <Input placeholder="입학 (2015.03)" value={editForm.startDate || ""} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
              <Input placeholder="졸업 (2019.02)" value={editForm.endDate || ""} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
              <Input placeholder="학점 (3.8/4.5)" value={editForm.gpa || ""} onChange={(e) => setEditForm({ ...editForm, gpa: e.target.value })} />
              <Input placeholder="비고" value={editForm.note || ""} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-muted px-2 py-0.5 rounded">{item.schoolType}</span>
                <span className="font-medium">{item.schoolName}</span>
                {item.major && <span className="text-muted-foreground text-sm">{item.major}</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1 flex gap-3 flex-wrap">
                {(item.startDate || item.endDate) && <span>{item.startDate} ~ {item.endDate}</span>}
                {item.status && <span>{item.status}</span>}
                {item.gpa && <span>학점: {item.gpa}</span>}
                {item.note && <span>{item.note}</span>}
              </div>
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.schoolType} onChange={(e) => setForm({ ...form, schoolType: e.target.value })}>
              {schoolTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <Input placeholder="학교명 *" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} />
            <Input placeholder="전공" value={form.major} onChange={(e) => setForm({ ...form, major: e.target.value })} />
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="">상태</option>
              {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Input placeholder="입학 (2015.03)" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input placeholder="졸업 (2019.02)" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            <Input placeholder="학점 (3.8/4.5)" value={form.gpa} onChange={(e) => setForm({ ...form, gpa: e.target.value })} />
            <Input placeholder="비고" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.schoolName.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />학력 추가</Button>
      )}
    </div>
  );
}

// ─── Career Section ──────────────────────────────────────────────
function CareerSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { companyName: "", position: "", startDate: "", endDate: "", isCurrent: false, description: "", achievements: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="회사명" value={editForm.companyName} onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })} />
              <Input placeholder="직책/직위" value={editForm.position} onChange={(e) => setEditForm({ ...editForm, position: e.target.value })} />
              <Input placeholder="시작 (2020.03)" value={editForm.startDate || ""} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
              <Input placeholder="종료 (2023.12)" value={editForm.endDate || ""} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editForm.isCurrent} onChange={(e) => setEditForm({ ...editForm, isCurrent: e.target.checked, endDate: e.target.checked ? "" : editForm.endDate })} />
              현재 재직 중
            </label>
            <Textarea placeholder="업무 설명" value={editForm.description || ""} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} />
            <Textarea placeholder="주요 성과" value={editForm.achievements || ""} onChange={(e) => setEditForm({ ...editForm, achievements: e.target.value })} rows={2} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.companyName}</span>
                <span className="text-sm text-muted-foreground">{item.position}</span>
                {item.isCurrent && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">재직중</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {item.startDate} ~ {item.isCurrent ? "현재" : item.endDate}
              </div>
              {item.description && <p className="text-sm mt-2">{item.description}</p>}
              {item.achievements && <p className="text-sm mt-1 text-primary">{item.achievements}</p>}
              {item.projects?.length > 0 && (
                <div className="mt-2 pl-3 border-l-2 border-muted space-y-1">
                  <span className="text-xs text-muted-foreground">연결된 프로젝트</span>
                  {item.projects.map((p: any) => (
                    <div key={p.id} className="text-sm">{p.name}</div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="회사명 *" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            <Input placeholder="직책/직위 *" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            <Input placeholder="시작 (2020.03)" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input placeholder="종료 (2023.12)" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm({ ...form, isCurrent: e.target.checked, endDate: e.target.checked ? "" : form.endDate })} />
            현재 재직 중
          </label>
          <Textarea placeholder="업무 설명" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <Textarea placeholder="주요 성과" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} rows={2} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.companyName.trim() || !form.position.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />경력 추가</Button>
      )}
    </div>
  );
}

// ─── Project Section ─────────────────────────────────────────────
interface ProjectSectionProps extends SectionProps {
  careers: any[];
}

function ProjectSection({ items, careers, onCreate, onUpdate, onDelete }: ProjectSectionProps) {
  const empty = { careerId: "", name: "", startDate: "", endDate: "", description: "", role: "", achievements: "", techStack: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="프로젝트명" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={editForm.careerId || ""} onChange={(e) => setEditForm({ ...editForm, careerId: e.target.value || null })}>
                <option value="">소속 회사 (선택)</option>
                {careers.map((c: any) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
              </select>
              <Input placeholder="시작 (2023.01)" value={editForm.startDate || ""} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
              <Input placeholder="종료 (2023.06)" value={editForm.endDate || ""} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
            </div>
            <Input placeholder="역할" value={editForm.role || ""} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })} />
            <Textarea placeholder="설명" value={editForm.description || ""} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} />
            <Textarea placeholder="성과" value={editForm.achievements || ""} onChange={(e) => setEditForm({ ...editForm, achievements: e.target.value })} rows={2} />
            <Input placeholder="기술 스택 (콤마 구분)" value={editForm.techStack || ""} onChange={(e) => setEditForm({ ...editForm, techStack: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.name}</span>
                {item.career && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{item.career.companyName}</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1 flex gap-3 flex-wrap">
                {(item.startDate || item.endDate) && <span>{item.startDate} ~ {item.endDate}</span>}
                {item.role && <span>역할: {item.role}</span>}
              </div>
              {item.description && <p className="text-sm mt-2">{item.description}</p>}
              {item.achievements && <p className="text-sm mt-1 text-primary">{item.achievements}</p>}
              {item.techStack && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {item.techStack.split(",").map((t: string, i: number) => (
                    <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">{t.trim()}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {items.length === 0 && !adding && (
        <div className="bg-white rounded-lg border p-8 text-center text-muted-foreground">
          등록된 프로젝트가 없습니다
        </div>
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="프로젝트명 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.careerId} onChange={(e) => setForm({ ...form, careerId: e.target.value })}>
              <option value="">소속 회사 (선택)</option>
              {careers.map((c: any) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </select>
            <Input placeholder="시작 (2023.01)" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input placeholder="종료 (2023.06)" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <Input placeholder="역할" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <Textarea placeholder="설명" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <Textarea placeholder="성과" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} rows={2} />
          <Input placeholder="기술 스택 (콤마 구분)" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.name.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />프로젝트 추가</Button>
      )}
    </div>
  );
}

// ─── Certification Section ───────────────────────────────────────
function CertificationSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { name: "", issuer: "", acquiredDate: "", expiryDate: "", note: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="자격증명" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              <Input placeholder="발급기관" value={editForm.issuer || ""} onChange={(e) => setEditForm({ ...editForm, issuer: e.target.value })} />
              <Input placeholder="취득일 (2020.06)" value={editForm.acquiredDate || ""} onChange={(e) => setEditForm({ ...editForm, acquiredDate: e.target.value })} />
              <Input placeholder="만료일" value={editForm.expiryDate || ""} onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })} />
            </div>
            <Input placeholder="비고" value={editForm.note || ""} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.name}</span>
                {item.issuer && <span className="text-sm text-muted-foreground">{item.issuer}</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1 flex gap-3 flex-wrap">
                {item.acquiredDate && <span>취득: {item.acquiredDate}</span>}
                {item.expiryDate && <span>만료: {item.expiryDate}</span>}
                {item.note && <span>{item.note}</span>}
              </div>
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="자격증명 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="발급기관" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
            <Input placeholder="취득일 (2020.06)" value={form.acquiredDate} onChange={(e) => setForm({ ...form, acquiredDate: e.target.value })} />
            <Input placeholder="만료일" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          </div>
          <Input placeholder="비고" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.name.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />자격증 추가</Button>
      )}
    </div>
  );
}

// ─── Training Section ────────────────────────────────────────────
function TrainingSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { name: "", organization: "", startDate: "", endDate: "", description: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="교육명" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              <Input placeholder="기관" value={editForm.organization || ""} onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })} />
              <Input placeholder="시작일 (2020.03)" value={editForm.startDate || ""} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
              <Input placeholder="종료일 (2020.06)" value={editForm.endDate || ""} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
            </div>
            <Textarea placeholder="설명" value={editForm.description || ""} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.name}</span>
                {item.organization && <span className="text-sm text-muted-foreground">{item.organization}</span>}
              </div>
              {(item.startDate || item.endDate) && (
                <div className="text-sm text-muted-foreground mt-1">{item.startDate} ~ {item.endDate}</div>
              )}
              {item.description && <p className="text-sm mt-2">{item.description}</p>}
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="교육명 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="기관" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
            <Input placeholder="시작일 (2020.03)" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input placeholder="종료일 (2020.06)" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <Textarea placeholder="설명" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.name.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />교육 추가</Button>
      )}
    </div>
  );
}

// ─── Skill Section ───────────────────────────────────────────────
function SkillSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const categories = ["프로그래밍 언어", "프레임워크", "DB", "인프라", "기타"];
  const levels = ["상", "중", "하"];
  const empty = { category: "프로그래밍 언어", name: "", level: "중" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const grouped = categories.reduce<Record<string, any[]>>((acc, cat) => {
    const catItems = items.filter((i) => i.category === cat);
    if (catItems.length > 0) acc[cat] = catItems;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      {Object.entries(grouped).map(([cat, catItems]) => (
        <div key={cat} className="bg-white rounded-lg border p-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">{cat}</h3>
          <div className="flex flex-wrap gap-2">
            {catItems.map((item: any) =>
              editingId === item.id ? (
                <div key={item.id} className="flex items-center gap-2 border rounded-lg p-2">
                  <select className="h-8 rounded border border-input bg-background px-2 text-sm" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Input className="h-8 w-28" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  <select className="h-8 rounded border border-input bg-background px-2 text-sm" value={editForm.level || ""} onChange={(e) => setEditForm({ ...editForm, level: e.target.value })}>
                    {levels.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingId(null)}><X className="h-3 w-3" /></Button>
                </div>
              ) : (
                <div key={item.id} className="group flex items-center gap-1 bg-muted rounded-full px-3 py-1.5 text-sm">
                  <span>{item.name}</span>
                  {item.level && <span className="text-xs text-muted-foreground ml-1">({item.level})</span>}
                  <button className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-3 w-3" /></button>
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => onDelete(item.id)}><Trash2 className="h-3 w-3 text-destructive" /></button>
                </div>
              )
            )}
          </div>
        </div>
      ))}

      {items.length === 0 && !adding && (
        <div className="bg-white rounded-lg border p-8 text-center text-muted-foreground">
          등록된 스킬이 없습니다
        </div>
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Input placeholder="스킬명 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              {levels.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.name.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />스킬 추가</Button>
      )}
    </div>
  );
}

// ─── Language Section ────────────────────────────────────────────
function LanguageSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { language: "", testName: "", score: "", date: "", note: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="언어 (영어)" value={editForm.language} onChange={(e) => setEditForm({ ...editForm, language: e.target.value })} />
              <Input placeholder="시험명 (TOEIC)" value={editForm.testName || ""} onChange={(e) => setEditForm({ ...editForm, testName: e.target.value })} />
              <Input placeholder="점수/등급 (850)" value={editForm.score || ""} onChange={(e) => setEditForm({ ...editForm, score: e.target.value })} />
              <Input placeholder="취득일 (2023.06)" value={editForm.date || ""} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
            </div>
            <Input placeholder="비고" value={editForm.note || ""} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.language}</span>
                {item.testName && <span className="text-sm text-muted-foreground">{item.testName}</span>}
                {item.score && <span className="text-sm font-semibold text-primary">{item.score}</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1 flex gap-3 flex-wrap">
                {item.date && <span>취득: {item.date}</span>}
                {item.note && <span>{item.note}</span>}
              </div>
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {items.length === 0 && !adding && (
        <div className="bg-white rounded-lg border p-8 text-center text-muted-foreground">
          등록된 어학 성적이 없습니다
        </div>
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="언어 * (영어)" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
            <Input placeholder="시험명 (TOEIC)" value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} />
            <Input placeholder="점수/등급 (850)" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
            <Input placeholder="취득일 (2023.06)" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <Input placeholder="비고" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.language.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />어학 추가</Button>
      )}
    </div>
  );
}

// ─── Award Section ───────────────────────────────────────────────
function AwardSection({ items, onCreate, onUpdate, onDelete }: SectionProps) {
  const empty = { name: "", issuer: "", date: "", note: "" };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  return (
    <div className="space-y-3">
      {items.map((item) =>
        editingId === item.id ? (
          <div key={item.id} className="bg-white rounded-lg border p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input placeholder="수상명" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              <Input placeholder="수여기관" value={editForm.issuer || ""} onChange={(e) => setEditForm({ ...editForm, issuer: e.target.value })} />
              <Input placeholder="수상일 (2020.06)" value={editForm.date || ""} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
              <Input placeholder="비고" value={editForm.note || ""} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />취소</Button>
              <Button size="sm" onClick={() => { onUpdate(item.id, editForm); setEditingId(null); }}><Save className="h-4 w-4 mr-1" />저장</Button>
            </div>
          </div>
        ) : (
          <div key={item.id} className="bg-white rounded-lg border p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.name}</span>
                {item.issuer && <span className="text-sm text-muted-foreground">{item.issuer}</span>}
              </div>
              <div className="text-sm text-muted-foreground mt-1 flex gap-3 flex-wrap">
                {item.date && <span>{item.date}</span>}
                {item.note && <span>{item.note}</span>}
              </div>
            </div>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditForm(item); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        )
      )}

      {items.length === 0 && !adding && (
        <div className="bg-white rounded-lg border p-8 text-center text-muted-foreground">
          등록된 수상 내역이 없습니다
        </div>
      )}

      {adding ? (
        <div className="bg-white rounded-lg border-2 border-dashed p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Input placeholder="수상명 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="수여기관" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
            <Input placeholder="수상일 (2020.06)" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input placeholder="비고" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => { setAdding(false); setForm(empty); }}><X className="h-4 w-4 mr-1" />취소</Button>
            <Button size="sm" disabled={!form.name.trim()} onClick={() => { onCreate(form); setAdding(false); setForm(empty); }}><Plus className="h-4 w-4 mr-1" />추가</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full border-dashed" onClick={() => setAdding(true)}><Plus className="h-4 w-4 mr-1" />수상 추가</Button>
      )}
    </div>
  );
}
