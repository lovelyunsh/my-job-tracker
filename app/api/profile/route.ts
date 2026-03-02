import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [
    basicInfo,
    militaryService,
    educations,
    certifications,
    trainings,
    careers,
    skills,
    languages,
    projects,
    awards,
    activities,
  ] = await Promise.all([
    prisma.basicInfo.findFirst(),
    prisma.militaryService.findFirst(),
    prisma.education.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.certification.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.training.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.career.findMany({ orderBy: { sortOrder: "asc" }, include: { projects: { orderBy: { sortOrder: "asc" } } } }),
    prisma.skill.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.language.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.project.findMany({ orderBy: { sortOrder: "asc" }, include: { career: { select: { id: true, companyName: true } } } }),
    prisma.award.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.activity.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({
    basicInfo,
    militaryService,
    educations,
    certifications,
    trainings,
    careers,
    skills,
    languages,
    projects,
    awards,
    activities,
  });
}
