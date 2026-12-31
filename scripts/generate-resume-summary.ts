import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const profile = await prisma.profile.findFirst({
    include: {
      educations: { orderBy: { order: "asc" } },
      certifications: { orderBy: { order: "asc" } },
    },
  });

  const projects = await prisma.project.findMany({
    include: {
      bullets: { orderBy: { order: "asc" } },
      domains: { include: { domain: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const lines: string[] = [];

  lines.push("================================================================================");
  lines.push("              CANDIDATE PORTFOLIO & RESUME ECOSYSTEM SUMMARY                    ");
  lines.push("================================================================================");
  lines.push("");

  if (profile) {
    lines.push("CANDIDATE INFORMATION:");
    lines.push(`Name:      ${profile.fullName}`);
    lines.push(`Email:     ${profile.email}`);
    lines.push(`Phone:     ${profile.phone}`);
    lines.push(`Location:  ${profile.location}`);
    lines.push(`GitHub:    ${profile.githubUrl}`);
    lines.push(`LinkedIn:  ${profile.linkedinUrl}`);
    lines.push(`Portfolio: ${profile.websiteUrl || "https://resume-ecosystem-builder.vercel.app"}`);
    lines.push("");
    lines.push("PROFESSIONAL SUMMARY:");
    lines.push(profile.summary || "");
    lines.push("");
    lines.push("CORE TECHNICAL SKILLS:");
    lines.push(`Languages:  ${profile.languages.join(", ")}`);
    lines.push(`Frameworks: ${profile.frameworks.join(", ")}`);
    lines.push(`Tools & DB: ${profile.tools.join(", ")}`);
    lines.push(`Strengths:  ${profile.strengths.join(", ")}`);
    lines.push("");
    lines.push("EDUCATION:");
    for (const edu of profile.educations) {
      lines.push(`- ${edu.degree} in ${edu.fieldOfStudy}`);
      lines.push(`  ${edu.institution} (${edu.startDate} – ${edu.endDate}) | ${edu.grade}`);
    }
    lines.push("");
  }

  lines.push("================================================================================");
  lines.push(`                   ENGINEERING PROJECTS SUMMARY (${projects.length} PROJECTS)                    `);
  lines.push("================================================================================");
  lines.push("");

  projects.forEach((proj, idx) => {
    lines.push(`PROJECT ${idx + 1}: ${proj.title}`);
    lines.push("-".repeat(80));
    lines.push(`Description: ${proj.description}`);
    lines.push(`Status:      ${proj.status}`);
    lines.push(`Tech Stack:  ${proj.techStack.join(", ")}`);
    lines.push(`Domains:     ${proj.domains.map((d) => d.domain.name).join(", ")}`);
    if (proj.liveUrl) lines.push(`Live URL:    ${proj.liveUrl}`);
    if (proj.githubUrl) lines.push(`GitHub:      ${proj.githubUrl}`);
    lines.push("Key Impact & Engineering Bullets:");
    proj.bullets.forEach((b, bIdx) => {
      lines.push(`  ${bIdx + 1}. ${b.text}`);
    });
    lines.push("");
  });

  lines.push("================================================================================");
  lines.push("END OF RESUME SUMMARY");
  lines.push("================================================================================");

  const outputPath = path.join(process.cwd(), "resume_summary.txt");
  fs.writeFileSync(outputPath, lines.join("\n"), "utf-8");
  console.log(`Successfully generated: ${outputPath}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
