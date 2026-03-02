import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const where = status ? { status: status as any } : {};

  const applications = await prisma.application.findMany({
    where,
    include: {
      coverLetters: {
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(applications);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const application = await prisma.application.create({
    data: {
      companyName: body.companyName,
      position: body.position,
      status: body.status || "PREPARING",
      deadline: body.deadline ? new Date(body.deadline) : null,
      salaryInfo: body.salaryInfo || null,
      jobPostingUrl: body.jobPostingUrl || null,
      jobPostingText: body.jobPostingText || null,
      memo: body.memo || null,
      coverLetters: body.coverLetters?.length
        ? {
            create: body.coverLetters.map(
              (cl: { question: string; charLimit?: number }, idx: number) => ({
                question: cl.question,
                charLimit: cl.charLimit || null,
                sortOrder: idx,
              })
            ),
          }
        : undefined,
    },
    include: {
      coverLetters: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return NextResponse.json(application, { status: 201 });
}
