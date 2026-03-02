import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      coverLetters: {
        orderBy: { sortOrder: "asc" },
      },
      images: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(application);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const data: any = {};
  if (body.companyName !== undefined) data.companyName = body.companyName;
  if (body.position !== undefined) data.position = body.position;
  if (body.status !== undefined) data.status = body.status;
  if (body.deadline !== undefined)
    data.deadline = body.deadline ? new Date(body.deadline) : null;
  if (body.salaryInfo !== undefined) data.salaryInfo = body.salaryInfo || null;
  if (body.jobPostingUrl !== undefined)
    data.jobPostingUrl = body.jobPostingUrl || null;
  if (body.jobPostingText !== undefined)
    data.jobPostingText = body.jobPostingText || null;
  if (body.interviewDate !== undefined)
    data.interviewDate = body.interviewDate
      ? new Date(body.interviewDate)
      : null;
  if (body.result !== undefined) data.result = body.result || null;
  if (body.memo !== undefined) data.memo = body.memo || null;
  if (body.remarks !== undefined) data.remarks = body.remarks || null;

  const application = await prisma.application.update({
    where: { id },
    data,
    include: {
      coverLetters: {
        orderBy: { sortOrder: "asc" },
      },
      images: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json(application);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.application.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
