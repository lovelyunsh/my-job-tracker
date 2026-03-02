"use client";

import { cn } from "@/lib/utils";
import { LayoutGrid, Table } from "lucide-react";

interface ViewToggleProps {
  view: "kanban" | "table";
  onViewChange: (view: "kanban" | "table") => void;
}

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex items-center border rounded-lg overflow-hidden">
      <button
        onClick={() => onViewChange("kanban")}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors",
          view === "kanban"
            ? "bg-primary text-primary-foreground"
            : "bg-background text-muted-foreground hover:text-foreground"
        )}
      >
        <LayoutGrid className="h-4 w-4" />
        칸반
      </button>
      <button
        onClick={() => onViewChange("table")}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors",
          view === "table"
            ? "bg-primary text-primary-foreground"
            : "bg-background text-muted-foreground hover:text-foreground"
        )}
      >
        <Table className="h-4 w-4" />
        테이블
      </button>
    </div>
  );
}
