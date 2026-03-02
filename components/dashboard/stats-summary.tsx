"use client";

import { STATUS_LABELS } from "@/lib/utils";

interface StatsSummaryProps {
  applications: any[];
}

export function StatsSummary({ applications }: StatsSummaryProps) {
  const total = applications.length;
  const statusCounts: Record<string, number> = {};

  for (const app of applications) {
    statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
  }

  const stats = [
    { label: "전체", value: total, color: "bg-gray-100 text-gray-800" },
    { label: STATUS_LABELS.PREPARING, value: statusCounts.PREPARING || 0, color: "bg-gray-100 text-gray-800" },
    { label: STATUS_LABELS.APPLIED, value: statusCounts.APPLIED || 0, color: "bg-blue-100 text-blue-800" },
    { label: STATUS_LABELS.INTERVIEWING, value: statusCounts.INTERVIEWING || 0, color: "bg-yellow-100 text-yellow-800" },
    { label: STATUS_LABELS.ACCEPTED, value: statusCounts.ACCEPTED || 0, color: "bg-green-100 text-green-800" },
    { label: STATUS_LABELS.REJECTED, value: statusCounts.REJECTED || 0, color: "bg-red-100 text-red-800" },
  ];

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-lg p-3 text-center ${stat.color}`}
        >
          <div className="text-2xl font-bold">{stat.value}</div>
          <div className="text-xs font-medium mt-1">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
