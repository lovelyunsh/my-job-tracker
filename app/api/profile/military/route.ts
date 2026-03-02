import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const item = await prisma.militaryService.findFirst();
  return NextResponse.json(item);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const existing = await prisma.militaryService.findFirst();
  const item = existing
    ? await prisma.militaryService.update({ where: { id: existing.id }, data: body })
    : await prisma.militaryService.create({ data: body });
  return NextResponse.json(item);
}
