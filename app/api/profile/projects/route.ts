import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const items = await prisma.project.findMany({
    orderBy: { sortOrder: "asc" },
    include: { career: { select: { id: true, companyName: true } } },
  });
  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.project.create({
    data: {
      careerId: body.careerId || null,
      name: body.name,
      startDate: body.startDate || null,
      endDate: body.endDate || null,
      description: body.description || null,
      role: body.role || null,
      achievements: body.achievements || null,
      techStack: body.techStack || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
