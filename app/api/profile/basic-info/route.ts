import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const item = await prisma.basicInfo.findFirst();
  return NextResponse.json(item);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const existing = await prisma.basicInfo.findFirst();
  const item = existing
    ? await prisma.basicInfo.update({ where: { id: existing.id }, data: body })
    : await prisma.basicInfo.create({ data: body });
  return NextResponse.json(item);
}
