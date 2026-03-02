import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const applications = await prisma.application.findMany({
    where: {
      coverLetters: {
        some: {
          isWritten: false,
        },
      },
    },
    include: {
      coverLetters: {
        where: {
          isWritten: false,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(applications);
}
