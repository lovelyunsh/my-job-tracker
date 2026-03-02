import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const items = await prisma.career.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.career.create({
    data: {
      companyName: body.companyName,
      position: body.position,
      startDate: body.startDate || null,
      endDate: body.endDate || null,
      isCurrent: body.isCurrent ?? false,
      description: body.description || null,
      achievements: body.achievements || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
