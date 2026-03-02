"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS, STATUS_COLORS, formatDate } from "@/lib/utils";
import { ExternalLink, Trash2 } from "lucide-react";

interface TableViewProps {
  applications: any[];
  onDelete: (id: string) => void;
}

export function TableView({ applications, onDelete }: TableViewProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="text-left p-3 font-medium">회사명</th>
            <th className="text-left p-3 font-medium">포지션</th>
            <th className="text-left p-3 font-medium">상태</th>
            <th className="text-left p-3 font-medium">마감일</th>
            <th className="text-left p-3 font-medium">자소서</th>
            <th className="text-left p-3 font-medium">수정일</th>
            <th className="text-center p-3 font-medium">액션</th>
          </tr>
        </thead>
        <tbody>
          {applications.length === 0 && (
            <tr>
              <td colSpan={7} className="text-center p-8 text-muted-foreground">
                등록된 채용 지원이 없습니다.
              </td>
            </tr>
          )}
          {applications.map((app) => {
            const totalLetters = app.coverLetters?.length || 0;
            const writtenLetters =
              app.coverLetters?.filter((cl: any) => cl.isWritten).length || 0;

            return (
              <tr key={app.id} className="border-t hover:bg-muted/30 transition-colors">
                <td className="p-3">
                  <Link
                    href={`/applications/${app.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {app.companyName}
                  </Link>
                  {app.jobPostingUrl && (
                    <a
                      href={app.jobPostingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 inline-block"
                    >
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </a>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">{app.position}</td>
                <td className="p-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[app.status]}`}
                  >
                    {STATUS_LABELS[app.status]}
                  </span>
                </td>
                <td className="p-3 text-muted-foreground">
                  {formatDate(app.deadline)}
                </td>
                <td className="p-3">
                  {totalLetters > 0 ? (
                    <Badge
                      variant={writtenLetters === totalLetters ? "default" : "secondary"}
                    >
                      {writtenLetters}/{totalLetters}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">
                  {formatDate(app.updatedAt)}
                </td>
                <td className="p-3 text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm(`"${app.companyName}" 지원을 삭제하시겠습니까?`)) {
                        onDelete(app.id);
                      }
                    }}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
