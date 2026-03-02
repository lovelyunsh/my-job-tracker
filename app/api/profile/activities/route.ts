import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const items = await prisma.activity.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.activity.create({
    data: {
      name: body.name,
      organization: body.organization || null,
      startDate: body.startDate || null,
      endDate: body.endDate || null,
      description: body.description || null,
      role: body.role || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
