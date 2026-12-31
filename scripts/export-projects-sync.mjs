import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

export async function exportProjectsFile(prismaClient) {
  const prisma = prismaClient || new PrismaClient();
  const shouldDisconnect = !prismaClient;

  try {
    const projects = await prisma.project.findMany({
      include: {
        domains: { include: { domain: true } },
        bullets: { orderBy: { order: 'asc' } }
      },
      orderBy: { createdAt: 'asc' }
    });

    // 1. Build Plain Text (PROJECTS.txt)
    let txt = `================================================================================\n`;
    txt += `                    AMAN GUPTA - ALL PORTFOLIO PROJECTS\n`;
    txt += `                   Last Updated: ${new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC\n`;
    txt += `================================================================================\n\n`;

    projects.forEach((p, idx) => {
      txt += `--------------------------------------------------------------------------------\n`;
      txt += `PROJECT ${idx + 1}: ${p.title.toUpperCase()}\n`;
      txt += `--------------------------------------------------------------------------------\n`;
      txt += `Status     : ${p.status === 'completed' ? 'Completed' : 'In Progress'}\n`;
      txt += `Domains    : ${p.domains.map(d => d.domain.name).join(', ') || 'General'}\n`;
      txt += `Tech Stack : ${p.techStack.join(', ')}\n`;
      if (p.liveUrl)   txt += `Live Demo  : ${p.liveUrl}\n`;
      if (p.githubUrl) txt += `GitHub     : ${p.githubUrl}\n`;
      txt += `Description: ${p.description}\n\n`;
      txt += `Key Achievements & Bullets:\n`;
      p.bullets.forEach((b, bIdx) => {
        txt += `  [${bIdx + 1}] ${b.text}\n`;
      });
      txt += `\n`;
    });

    // 2. Build Markdown (PROJECTS.md)
    let md = `# Aman Gupta — All Projects Portfolio\n\n`;
    md += `> **Total Projects:** ${projects.length}  \n`;
    md += `> **Last Synchronized:** ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}  \n\n`;
    md += `This file is automatically updated whenever a project is added, modified, or removed in the Resume Ecosystem.\n\n`;
    md += `---\n\n`;

    projects.forEach((p, idx) => {
      md += `## ${idx + 1}. ${p.title}\n\n`;
      md += `- **Status:** \`${p.status === 'completed' ? 'Completed' : 'In Progress'}\`\n`;
      md += `- **Domains:** ${p.domains.map(d => `\`${d.domain.name}\``).join(', ') || 'General'}\n`;
      md += `- **Tech Stack:** ${p.techStack.join(', ')}\n`;
      if (p.liveUrl) md += `- **Live Demo:** [${p.liveUrl}](${p.liveUrl})\n`;
      if (p.githubUrl) md += `- **GitHub:** [${p.githubUrl}](${p.githubUrl})\n`;
      md += `\n**Description:**\n>${p.description}\n\n`;
      md += `**Key Bullets:**\n`;
      p.bullets.forEach((b) => {
        md += `- ${b.text}\n`;
      });
      md += `\n---\n\n`;
    });

    const rootDir = process.cwd();
    const txtPath = path.join(rootDir, 'PROJECTS.txt');
    const mdPath = path.join(rootDir, 'PROJECTS.md');

    fs.writeFileSync(txtPath, txt, 'utf8');
    fs.writeFileSync(mdPath, md, 'utf8');

    console.log(`✓ Synchronized: ${txtPath} (${Buffer.byteLength(txt)} bytes)`);
    console.log(`✓ Synchronized: ${mdPath} (${Buffer.byteLength(md)} bytes)`);
  } finally {
    if (shouldDisconnect) {
      await prisma.$disconnect();
    }
  }
}

// If executed directly
if (process.argv[1] && process.argv[1].endsWith('export-projects-sync.mjs')) {
  exportProjectsFile().catch(console.error);
}
