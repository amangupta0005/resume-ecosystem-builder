import fs from "fs";
import path from "path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ExternalHyperlink,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  convertInchesToTwip,
} from "docx";

// ============================================================
// RESUME CONTENT — Marketing variant for Aman Gupta
// ============================================================

const FONT = "Calibri";

const resume = {
  name: "Aman Gupta",
  title: "Software Engineer | Full-Stack Developer & Marketing-Minded Builder",
  contact: [
    { label: "Bengaluru, India" },
    { label: "+91 7006450243" },
    { label: "ag7921676@gmail.com", href: "mailto:ag7921676@gmail.com" },
    { label: "linkedin.com/in/aman-gupta-7b352a2a4", href: "https://linkedin.com/in/aman-gupta-7b352a2a4" },
    { label: "portfolio-eta-six-pihjxyrel8.vercel.app", href: "https://portfolio-eta-six-pihjxyrel8.vercel.app" },
    { label: "github.com/amangupta0005", href: "https://github.com/amangupta0005" },
  ],
  summary:
    "Final-year Computer Science student (CGPA 9.38) who builds and ships full-stack products and understands how they reach users. I have launched live web apps with subscription billing, authentication and analytics-ready dashboards, and I built a tool that tailors resumes to different job audiences with keyword auditing. I want to apply that mix of technical skill and audience-focused messaging to marketing work.",
  skills: [
    {
      category: "Marketing & Communication",
      items: "Audience targeting and positioning, copywriting with AI tools, keyword and ATS optimisation, product storytelling",
    },
    {
      category: "Technical",
      items: "React, Next.js, Node.js, TypeScript, Python, PostgreSQL, MongoDB, Redis, REST APIs, Stripe, Docker, AWS, Git",
    },
    {
      category: "Tools",
      items: "Gemini and Claude (AI tools), VS Code, Postman, GitHub Actions",
    },
  ],
  projects: [
    {
      title: "Resume Ecosystem Builder",
      tech: "Next.js, TypeScript, PostgreSQL, Redis, Docker, AWS",
      liveUrl: "https://resume-ecosystem-builder.vercel.app",
      liveLabel: "resume-ecosystem-builder.vercel.app",
      githubUrl: "https://github.com/amangupta0005/resume-ecosystem-builder",
      bullets: [
        "Built a platform that produces multiple resume variants for different job domains, so the same background is positioned differently for each audience.",
        "Added real-time keyword auditing against target job descriptions and one-click Markdown export, a hands-on exercise in audience targeting and message fit.",
        "Deployed with Docker on AWS EC2 with Redis caching and rate limiting.",
      ],
    },
    {
      title: "QuickGPT: AI Chatbot Platform",
      tech: "React, Node.js, MongoDB, Gemini 2.5 Flash, Stripe",
      liveUrl: "https://quick-gpt-smoky.vercel.app",
      liveLabel: "quick-gpt-smoky.vercel.app",
      githubUrl: "https://github.com/amangupta0005/QuickGpt",
      bullets: [
        "Shipped a multimodal AI chat product with Google sign-in, a community image-sharing feed and Stripe subscription billing, covering the full path from sign-up to paid user.",
        "Set up CI/CD with GitHub Actions and HTTPS on a custom domain for reliable releases.",
      ],
    },
    {
      title: "CryptoStack: Real-Time Crypto Tracker",
      tech: "React, Node.js, Socket.io, MongoDB, Redis",
      liveUrl: "https://frontend-phi-ten-11.vercel.app",
      liveLabel: "frontend-phi-ten-11.vercel.app",
      githubUrl: "https://github.com/amangupta0005/crypto-project",
      bullets: [
        "Built a live-data product with charts, personalised portfolios and multi-user chat, focused on keeping users engaged.",
        "Used Redis caching to keep live market data fast under load.",
      ],
    },
  ],
  education: [
    {
      degree: "Bachelor of Engineering (B.E.) — Computer Science and Engineering",
      institution: "Global Academy of Technology, Bengaluru",
      dates: "2023 – 2027",
      detail: "CGPA: 9.38 / 10",
    },
    {
      degree: "Higher Secondary (Class 12) — JKBOSE",
      institution: "Science",
      dates: "",
      detail: "81.4%",
    },
  ],
};

// ============================================================
// HELPERS
// ============================================================

function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: { color: "222222", space: 2, style: BorderStyle.SINGLE, size: 6 },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        font: FONT,
        size: 22,
        color: "111111",
      }),
    ],
  });
}

function contactSeparator(): TextRun {
  return new TextRun({ text: "  |  ", font: FONT, size: 19, color: "555555" });
}

// ============================================================
// DOCUMENT BUILDER
// ============================================================

async function main() {
  const children: Paragraph[] = [];

  // — NAME —
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: resume.name.toUpperCase(),
          bold: true,
          font: FONT,
          size: 36,
          color: "000000",
        }),
      ],
    })
  );

  // — TARGET TITLE —
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: "SOFTWARE ENGINEER  |  FULL-STACK DEVELOPER & MARKETING-MINDED BUILDER",
          bold: true,
          font: FONT,
          size: 21,
          color: "333333",
        }),
      ],
    })
  );

  // — CONTACT LINE with clickable links —
  const contactChildren: (TextRun | ExternalHyperlink)[] = [];

  resume.contact.forEach((c, i) => {
    if (i > 0) contactChildren.push(contactSeparator());

    if (c.href) {
      contactChildren.push(
        new ExternalHyperlink({
          link: c.href,
          children: [
            new TextRun({
              text: c.label,
              font: FONT,
              size: 19,
              color: "0000EE",
              style: "Hyperlink",
            }),
          ],
        })
      );
    } else {
      contactChildren.push(
        new TextRun({ text: c.label, font: FONT, size: 19, color: "555555" })
      );
    }
  });

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: contactChildren,
    })
  );

  // — PROFESSIONAL SUMMARY —
  children.push(sectionHeading("Professional Summary"));
  children.push(
    new Paragraph({
      spacing: { after: 120, line: 260 },
      children: [
        new TextRun({
          text: resume.summary,
          font: FONT,
          size: 21,
          color: "222222",
        }),
      ],
    })
  );

  // — SKILLS —
  children.push(sectionHeading("Skills"));
  for (const skill of resume.skills) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: `${skill.category}: `,
            bold: true,
            font: FONT,
            size: 21,
            color: "111111",
          }),
          new TextRun({
            text: skill.items,
            font: FONT,
            size: 21,
            color: "333333",
          }),
        ],
      })
    );
  }

  // — KEY PROJECTS —
  children.push(sectionHeading("Key Projects"));

  for (const proj of resume.projects) {
    // Project header line: Title  |  Tech  [GitHub]  [Live]
    const headerChildren: (TextRun | ExternalHyperlink)[] = [
      new TextRun({
        text: proj.title,
        bold: true,
        font: FONT,
        size: 22,
        color: "000000",
      }),
      new TextRun({
        text: `  |  ${proj.tech}`,
        font: FONT,
        size: 20,
        color: "555555",
      }),
      new TextRun({ text: "  ", font: FONT, size: 20 }),
      new ExternalHyperlink({
        link: proj.githubUrl,
        children: [
          new TextRun({
            text: "[GitHub]",
            font: FONT,
            size: 20,
            color: "0000EE",
            style: "Hyperlink",
          }),
        ],
      }),
      new TextRun({ text: "  ", font: FONT, size: 20 }),
      new ExternalHyperlink({
        link: proj.liveUrl,
        children: [
          new TextRun({
            text: "[Live Demo]",
            font: FONT,
            size: 20,
            color: "006600",
            style: "Hyperlink",
          }),
        ],
      }),
    ];

    children.push(
      new Paragraph({
        spacing: { before: 120, after: 40 },
        children: headerChildren,
      })
    );

    // Bullets
    for (const bullet of proj.bullets) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40, line: 240 },
          children: [
            new TextRun({ text: bullet, font: FONT, size: 21, color: "222222" }),
          ],
        })
      );
    }
  }

  // — EDUCATION —
  children.push(sectionHeading("Education"));
  for (const edu of resume.education) {
    children.push(
      new Paragraph({
        spacing: { before: 80, after: 30 },
        children: [
          new TextRun({ text: edu.degree, bold: true, font: FONT, size: 21, color: "111111" }),
          new TextRun({ text: ` — ${edu.institution}`, font: FONT, size: 21, color: "333333" }),
          ...(edu.dates
            ? [new TextRun({ text: ` (${edu.dates})`, font: FONT, size: 20, color: "666666" })]
            : []),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({ text: edu.detail, font: FONT, size: 20, color: "555555" }),
        ],
      })
    );
  }

  // ============================================================
  // COMPILE DOCUMENT
  // ============================================================

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(0.75),
              bottom: convertInchesToTwip(0.75),
              left: convertInchesToTwip(0.8),
              right: convertInchesToTwip(0.8),
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = path.join(process.cwd(), "Aman_Gupta_Marketing_Resume.docx");
  fs.writeFileSync(outPath, buffer);
  console.log(`✓ Generated: ${outPath}  (${buffer.length} bytes)`);
}

main().catch(console.error);
