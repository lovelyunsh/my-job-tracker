"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Draggable } from "@hello-pangea/dnd";
import { Calendar, FileText } from "lucide-react";

interface KanbanCardProps {
  application: any;
  index: number;
}

export function KanbanCard({ application, index }: KanbanCardProps) {
  const totalLetters = application.coverLetters?.length || 0;
  const writtenLetters =
    application.coverLetters?.filter((cl: any) => cl.isWritten).length || 0;

  return (
    <Draggable draggableId={application.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-lg border p-3 shadow-sm hover:shadow-md transition-shadow ${
            snapshot.isDragging ? "shadow-lg ring-2 ring-primary/20" : ""
          }`}
        >
          <Link href={`/applications/${application.id}`}>
            <h3 className="font-semibold text-sm truncate">
              {application.companyName}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {application.position}
            </p>
            <div className="flex items-center justify-between mt-3">
              {application.deadline && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formatDate(application.deadline)}
                </div>
              )}
              {totalLetters > 0 && (
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3 text-muted-foreground" />
                  <Badge
                    variant={writtenLetters === totalLetters ? "default" : "secondary"}
                    className="text-[10px] px-1.5 py-0"
                  >
                    {writtenLetters}/{totalLetters}
                  </Badge>
                </div>
              )}
            </div>
          </Link>
        </div>
      )}
    </Draggable>
  );
}
