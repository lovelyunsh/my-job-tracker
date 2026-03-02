import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const coverLetter = await prisma.coverLetter.create({
    data: {
      applicationId: body.applicationId,
      question: body.question,
      charLimit: body.charLimit || null,
      sortOrder: body.sortOrder || 0,
    },
  });

  return NextResponse.json(coverLetter, { status: 201 });
}
