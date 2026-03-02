import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const items = await prisma.certification.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const item = await prisma.certification.create({
    data: {
      name: body.name,
      issuer: body.issuer || null,
      acquiredDate: body.acquiredDate || null,
      expiryDate: body.expiryDate || null,
      note: body.note || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
