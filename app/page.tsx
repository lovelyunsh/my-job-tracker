"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ViewToggle } from "@/components/dashboard/view-toggle";
import { StatsSummary } from "@/components/dashboard/stats-summary";
import { KanbanBoard } from "@/components/dashboard/kanban-board";
import { TableView } from "@/components/dashboard/table-view";
import { Plus, LogOut, User } from "lucide-react";
import { signOut } from "next-auth/react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchApplications();
    }
  }, [status]);

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      setApplications(data);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
    );
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
    setApplications((prev) => prev.filter((app) => app.id !== id));
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">로딩 중...</p>
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold">채용 지원 대시보드</h1>
          <div className="flex items-center gap-3">
            <Link href="/profile">
              <Button variant="outline" size="sm">
                <User className="h-4 w-4 mr-1" />
                내 정보
              </Button>
            </Link>
            <Link href="/applications/new">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                새 지원
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut()}
              title="로그아웃"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <StatsSummary applications={applications} />

        <div className="flex items-center justify-between">
          <ViewToggle view={view} onViewChange={setView} />
        </div>

        {view === "kanban" ? (
          <KanbanBoard
            applications={applications}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <TableView applications={applications} onDelete={handleDelete} />
        )}
      </main>
    </div>
  );
}
