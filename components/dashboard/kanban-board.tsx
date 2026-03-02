"use client";

import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { KanbanColumn } from "./kanban-column";

const STATUSES = ["PREPARING", "APPLIED", "INTERVIEWING", "ACCEPTED", "REJECTED"];

interface KanbanBoardProps {
  applications: any[];
  onStatusChange: (id: string, newStatus: string) => void;
}

export function KanbanBoard({ applications, onStatusChange }: KanbanBoardProps) {
  const columns: Record<string, any[]> = {};
  for (const status of STATUSES) {
    columns[status] = applications.filter((app) => app.status === status);
  }

  const handleDragEnd = (result: DropResult) => {
    const { draggableId, destination } = result;
    if (!destination) return;

    const newStatus = destination.droppableId;
    const app = applications.find((a) => a.id === draggableId);
    if (app && app.status !== newStatus) {
      onStatusChange(draggableId, newStatus);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            applications={columns[status]}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
