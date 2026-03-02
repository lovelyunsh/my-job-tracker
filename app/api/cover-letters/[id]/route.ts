import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const coverLetter = await prisma.coverLetter.findUnique({
    where: { id },
  });

  if (!coverLetter) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const answer = body.answer as string;

  // 글자수 제한 경고 체크
  let warning: string | null = null;
  if (coverLetter.charLimit && answer && answer.length > coverLetter.charLimit) {
    warning = `글자수 제한 초과: ${answer.length}/${coverLetter.charLimit}자`;
  }

  const updated = await prisma.coverLetter.update({
    where: { id },
    data: {
      answer,
      isWritten: !!answer,
    },
  });

  return NextResponse.json({ ...updated, warning });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.coverLetter.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
