import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const items = await prisma.education.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.education.create({
    data: {
      schoolType: body.schoolType,
      schoolName: body.schoolName,
      major: body.major || null,
      startDate: body.startDate || null,
      endDate: body.endDate || null,
      status: body.status || null,
      gpa: body.gpa || null,
      note: body.note || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
