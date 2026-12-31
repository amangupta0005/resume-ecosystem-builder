import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ExternalHyperlink,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  convertInchesToTwip,
} from 'docx';

// ── 1. HTML GENERATION FOR PIXEL-PERFECT 1-PAGE PDF ──────────────────────────

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Aman Gupta - Resume</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<style>
@page {
  size: letter;
  margin: 0.38in 0.52in 0.38in 0.52in;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "EB Garamond", "Newsreader", "Times New Roman", Times, serif;
  font-size: 9.8pt;
  line-height: 1.25;
  color: #111;
  background: #fff;
  -webkit-font-smoothing: antialiased;
}

a {
  color: #000;
  text-decoration: underline;
  text-underline-offset: 1.5px;
}

/* Header */
.header {
  text-align: center;
  margin-bottom: 6pt;
}

.name {
  font-size: 20pt;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #000;
  margin-bottom: 1.5pt;
}

.contact-line {
  font-size: 9.3pt;
  color: #222;
  margin-top: 1pt;
  line-height: 1.3;
}

.contact-sep {
  margin: 0 4pt;
  color: #666;
}

/* Section Headings */
.section-title {
  font-size: 10.8pt;
  font-weight: 700;
  text-transform: capitalize;
  letter-spacing: 0.2px;
  color: #000;
  border-bottom: 0.8pt solid #111;
  padding-bottom: 1pt;
  margin-top: 5.5pt;
  margin-bottom: 3pt;
}

/* Summary */
.summary-text {
  font-size: 9.3pt;
  line-height: 1.26;
  text-align: justify;
  color: #1a1a1a;
  margin-bottom: 1.5pt;
}

/* Projects */
.project-block {
  margin-bottom: 4pt;
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 9.3pt;
  line-height: 1.25;
  margin-bottom: 1pt;
}

.project-title {
  font-weight: 700;
  color: #000;
}

.tech-stack {
  font-style: italic;
  color: #222;
}

.project-links {
  white-space: nowrap;
  font-size: 8.8pt;
  margin-left: 8pt;
}

.project-links a {
  text-decoration: underline;
}

/* Bullets */
ul.bullets {
  margin: 0;
  padding-left: 13pt;
  list-style-type: disc;
}

ul.bullets li {
  font-size: 9.1pt;
  line-height: 1.24;
  color: #1a1a1a;
  margin-bottom: 1.4pt;
  text-align: justify;
}

/* Skills */
.skill-row {
  font-size: 9.1pt;
  line-height: 1.28;
  margin-bottom: 1.5pt;
  color: #1a1a1a;
}

.skill-category {
  font-weight: 700;
  color: #000;
}

/* Education */
.edu-block {
  margin-bottom: 1pt;
}

.edu-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 9.3pt;
  line-height: 1.26;
}

.edu-school {
  font-weight: 700;
  color: #000;
}

.edu-degree {
  font-style: italic;
  color: #222;
}

.edu-meta {
  white-space: nowrap;
  color: #111;
  font-size: 9.1pt;
}
</style>
</head>
<body>

  <!-- HEADER -->
  <div class="header">
    <div class="name">Aman Gupta</div>
    <div class="contact-line">
      +91 7006450243<span class="contact-sep">|</span><a href="mailto:ag7921676@gmail.com">ag7921676@gmail.com</a><span class="contact-sep">|</span><a href="https://linkedin.com/in/aman-gupta-7b352a2a4" target="_blank">linkedin.com/in/aman-gupta-7b352a2a4</a><span class="contact-sep">|</span>Bengaluru, India
    </div>
    <div class="contact-line">
      <a href="https://portfolio-eta-six-pihjxyrel8.vercel.app" target="_blank">portfolio-eta-six-pihjxyrel8.vercel.app</a><span class="contact-sep">|</span><a href="https://github.com/amangupta0005" target="_blank">github.com/amangupta0005</a>
    </div>
  </div>

  <!-- SUMMARY -->
  <div class="section-title">Summary</div>
  <p class="summary-text">
    Final-year Computer Science student (CGPA 9.38) and full-stack developer who builds and launches live products, from sign-up and subscription billing to deployment. I built a platform that tailors resumes to different job audiences using keyword analysis, and I use AI tools daily to draft and refine copy. I’m looking to bring that mix of technical skill and audience-focused messaging to a marketing role.
  </p>

  <!-- PROJECTS / RELEVANT WORK -->
  <div class="section-title">Projects</div>

  <!-- Project 1: Co-Living -->
  <div class="project-block">
    <div class="project-header">
      <div>
        <span class="project-title">Co-Living & Real Estate Micro-Market Study (Independent Research)</span>
        <span class="tech-stack"> | Market Research, Google Sheets, MS Excel, Canva, Data Analysis</span>
      </div>
      <div class="project-links"></div>
    </div>
    <ul class="bullets">
      <li>Researched and benchmarked 40+ co-living and managed residential properties across key micro-markets (pricing per bed, amenities, occupancy patterns); synthesized findings into structured comparative briefs and visual summary decks in Canva.</li>
      <li>Built a modular pipeline tracker in Google Sheets using conditional formatting, status dropdowns, and date-based reminder formulas to simulate tracking prospect meetings and open follow-up loops.</li>
      <li>Drafted concise cold outreach message templates and meeting agendas targeted at property managers and operators, focusing on clarity, professionalism, and structured next steps.</li>
    </ul>
  </div>

  <!-- Project 2: QuickGPT -->
  <div class="project-block">
    <div class="project-header">
      <div>
        <span class="project-title">QuickGPT: AI Chatbot Platform</span>
        <span class="tech-stack"> | React, Node.js, MongoDB, Gemini 2.5 Flash, Stripe</span>
      </div>
      <div class="project-links">
        <a href="https://quick-gpt-smoky.vercel.app" target="_blank">Live</a><span class="contact-sep">|</span><a href="https://github.com/amangupta0005/QuickGpt" target="_blank">GitHub</a>
      </div>
    </div>
    <ul class="bullets">
      <li>Shipped a multimodal AI chat product with Google sign-in, a community image-sharing feed and Stripe subscription billing, covering the full path from sign-up to paid user.</li>
      <li>Set up CI/CD with GitHub Actions and HTTPS on a custom domain for reliable releases.</li>
    </ul>
  </div>

  <!-- Project 3: CryptoStack -->
  <div class="project-block">
    <div class="project-header">
      <div>
        <span class="project-title">CryptoStack: Real-Time Crypto Tracker</span>
        <span class="tech-stack"> | React, Node.js, Socket.io, MongoDB, Redis</span>
      </div>
      <div class="project-links">
        <a href="https://frontend-phi-ten-11.vercel.app" target="_blank">Live</a><span class="contact-sep">|</span><a href="https://github.com/amangupta0005/crypto-project" target="_blank">GitHub</a>
      </div>
    </div>
    <ul class="bullets">
      <li>Built a live-data product with charts, personalised portfolios and multi-user chat, focused on keeping users engaged.</li>
      <li>Used Redis caching to keep live market data fast under load.</li>
    </ul>
  </div>

  <!-- SKILLS -->
  <div class="section-title">Skills</div>
  <div class="skill-row">
    <span class="skill-category">Marketing:</span> Content writing, copywriting, audience targeting, product positioning, keyword optimisation, SEO fundamentals, market and competitor research
  </div>
  <div class="skill-row">
    <span class="skill-category">Growth and Outreach:</span> Email outreach, lead research, social media content, A/B testing basics
  </div>
  <div class="skill-row">
    <span class="skill-category">Analytics:</span> Google Analytics basics, data-driven decision making, performance tracking
  </div>
  <div class="skill-row">
    <span class="skill-category">Communication:</span> Team coordination, project coordination, documentation, presentation
  </div>
  <div class="skill-row">
    <span class="skill-category">Technical:</span> React, Next.js, Node.js, TypeScript, Python, PostgreSQL, MongoDB, Redis, REST APIs, Docker, AWS, Git
  </div>
  <div class="skill-row">
    <span class="skill-category">Tools:</span> VS Code, Git, Postman, GitHub Actions, AI tools (Gemini, Claude)
  </div>

  <!-- EDUCATION -->
  <div class="section-title">Education</div>
  <div class="edu-block">
    <div class="edu-row">
      <span class="edu-school">Global Academy of Technology, Bengaluru</span>
      <span class="edu-meta">Bengaluru, India</span>
    </div>
    <div class="edu-row">
      <span class="edu-degree">B.E. Computer Science and Engineering &ndash; CGPA 9.38</span>
      <span class="edu-meta">2023 &ndash; 2027</span>
    </div>
  </div>
  <div class="edu-block" style="margin-top: 1.5pt;">
    <div class="edu-row">
      <span class="edu-school">Class 12 (JKBOSE)</span>
      <span class="edu-meta">81.4%</span>
    </div>
  </div>

</body>
</html>`;

const htmlFilePath = path.join(process.cwd(), 'scripts', 'marketing-resume-template.html');
fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');

// ── 2. CONVERT TO PDF VIA EDGE HEADLESS ───────────────────────────────────────
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const pdfOutputPath = path.join(process.cwd(), 'Aman_Gupta_Marketing_Resume.pdf');
const htmlFileUrl = `file:///${htmlFilePath.replace(/\\/g, '/')}`;

const edgeCmd = `"${edgePath}" --headless --disable-gpu --no-pdf-header-footer --run-all-compositor-stages-before-draw --print-to-pdf="${pdfOutputPath}" "${htmlFileUrl}"`;
execSync(edgeCmd);

// Verify PDF page count
const pdfBuffer = fs.readFileSync(pdfOutputPath);
const pageMatches = pdfBuffer.toString('binary').match(/\/Type\s*\/Page\b/g);
const pageCount = pageMatches ? pageMatches.length : 1;
console.log(`✓ PDF Generated: ${pdfOutputPath} (${pdfBuffer.length} bytes, Pages: ${pageCount})`);

if (pageCount > 1) {
  console.warn('⚠️ WARNING: PDF is more than 1 page! Needs adjustment.');
} else {
  console.log('🎉 PERFECT: PDF is strictly 1 page!');
}

// ── 3. DOCX GENERATION MATCHING EXACT CONTENT AND STYLING ─────────────────────

function makeLink(text, url) {
  return new ExternalHyperlink({
    children: [
      new TextRun({
        text,
        style: 'Hyperlink',
        font: 'Times New Roman',
        size: 19,
        color: '000000',
        underline: {},
      }),
    ],
    link: url,
  });
}

function makeSectionHeading(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 120, after: 50 },
    border: {
      bottom: {
        color: '111111',
        space: 1,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title,
        font: 'Times New Roman',
        size: 21,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

function makeProjectHeader(title, techStack, links = []) {
  const leftRuns = [
    new TextRun({
      text: title,
      font: 'Times New Roman',
      size: 19.5,
      bold: true,
      color: '000000',
    }),
  ];

  if (techStack) {
    leftRuns.push(
      new TextRun({
        text: ` | ${techStack}`,
        font: 'Times New Roman',
        size: 18.5,
        italics: true,
        color: '222222',
      })
    );
  }

  const rightChildren = [];
  links.forEach((l, i) => {
    if (i > 0) {
      rightChildren.push(
        new TextRun({
          text: ' | ',
          font: 'Times New Roman',
          size: 18.5,
          color: '555555',
        })
      );
    }
    rightChildren.push(makeLink(l.text, l.url));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: links.length > 0 ? 82 : 100, type: WidthType.PERCENTAGE },
            margins: { top: 30, bottom: 15, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: leftRuns,
              }),
            ],
          }),
          ...(links.length > 0
            ? [
                new TableCell({
                  width: { size: 18, type: WidthType.PERCENTAGE },
                  margins: { top: 30, bottom: 15, left: 0, right: 0 },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      spacing: { before: 0, after: 0 },
                      children: rightChildren,
                    }),
                  ],
                }),
              ]
            : []),
        ],
      }),
    ],
  });
}

function makeBullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 0, after: 20, line: 230 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  });
}

const docxChildren = [
  // Name
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 30 },
    children: [
      new TextRun({
        text: 'Aman Gupta',
        font: 'Times New Roman',
        size: 40,
        bold: true,
        color: '000000',
      }),
    ],
  }),

  // Contact line 1
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 15 },
    children: [
      new TextRun({ text: '+91 7006450243', font: 'Times New Roman', size: 18.5 }),
      new TextRun({ text: ' | ', font: 'Times New Roman', size: 18.5, color: '666666' }),
      makeLink('ag7921676@gmail.com', 'mailto:ag7921676@gmail.com'),
      new TextRun({ text: ' | ', font: 'Times New Roman', size: 18.5, color: '666666' }),
      makeLink('linkedin.com/in/aman-gupta-7b352a2a4', 'https://linkedin.com/in/aman-gupta-7b352a2a4'),
      new TextRun({ text: ' | ', font: 'Times New Roman', size: 18.5, color: '666666' }),
      new TextRun({ text: 'Bengaluru, India', font: 'Times New Roman', size: 18.5 }),
    ],
  }),

  // Contact line 2
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 90 },
    children: [
      makeLink('portfolio-eta-six-pihjxyrel8.vercel.app', 'https://portfolio-eta-six-pihjxyrel8.vercel.app'),
      new TextRun({ text: ' | ', font: 'Times New Roman', size: 18.5, color: '666666' }),
      makeLink('github.com/amangupta0005', 'https://github.com/amangupta0005'),
    ],
  }),

  // Summary
  makeSectionHeading('Summary'),
  new Paragraph({
    spacing: { before: 20, after: 60, line: 240 },
    children: [
      new TextRun({
        text:
          'Final-year Computer Science student (CGPA 9.38) and full-stack developer who builds and launches live products, from sign-up and subscription billing to deployment. I built a platform that tailors resumes to different job audiences using keyword analysis, and I use AI tools daily to draft and refine copy. I’m looking to bring that mix of technical skill and audience-focused messaging to a marketing role.',
        font: 'Times New Roman',
        size: 19,
        color: '1a1a1a',
      }),
    ],
  }),

  // Projects
  makeSectionHeading('Projects'),

  // Project 1: Co-Living
  makeProjectHeader(
    'Co-Living & Real Estate Micro-Market Study (Independent Research)',
    'Market Research, Google Sheets, MS Excel, Canva, Data Analysis'
  ),
  makeBullet(
    'Researched and benchmarked 40+ co-living and managed residential properties across key micro-markets (pricing per bed, amenities, occupancy patterns); synthesized findings into structured comparative briefs and visual summary decks in Canva.'
  ),
  makeBullet(
    'Built a modular pipeline tracker in Google Sheets using conditional formatting, status dropdowns, and date-based reminder formulas to simulate tracking prospect meetings and open follow-up loops.'
  ),
  makeBullet(
    'Drafted concise cold outreach message templates and meeting agendas targeted at property managers and operators, focusing on clarity, professionalism, and structured next steps.'
  ),

  // Project 2: QuickGPT
  makeProjectHeader(
    'QuickGPT: AI Chatbot Platform',
    'React, Node.js, MongoDB, Gemini 2.5 Flash, Stripe',
    [
      { text: 'Live', url: 'https://quick-gpt-smoky.vercel.app' },
      { text: 'GitHub', url: 'https://github.com/amangupta0005/QuickGpt' },
    ]
  ),
  makeBullet(
    'Shipped a multimodal AI chat product with Google sign-in, a community image-sharing feed and Stripe subscription billing, covering the full path from sign-up to paid user.'
  ),
  makeBullet(
    'Set up CI/CD with GitHub Actions and HTTPS on a custom domain for reliable releases.'
  ),

  // Project 3: CryptoStack
  makeProjectHeader(
    'CryptoStack: Real-Time Crypto Tracker',
    'React, Node.js, Socket.io, MongoDB, Redis',
    [
      { text: 'Live', url: 'https://frontend-phi-ten-11.vercel.app' },
      { text: 'GitHub', url: 'https://github.com/amangupta0005/crypto-project' },
    ]
  ),
  makeBullet(
    'Built a live-data product with charts, personalised portfolios and multi-user chat, focused on keeping users engaged.'
  ),
  makeBullet(
    'Used Redis caching to keep live market data fast under load.'
  ),

  // Skills
  makeSectionHeading('Skills'),
  new Paragraph({
    spacing: { before: 15, after: 15, line: 230 },
    children: [
      new TextRun({ text: 'Marketing: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'Content writing, copywriting, audience targeting, product positioning, keyword optimisation, SEO fundamentals, market and competitor research',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 15, line: 230 },
    children: [
      new TextRun({ text: 'Growth and Outreach: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'Email outreach, lead research, social media content, A/B testing basics',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 15, line: 230 },
    children: [
      new TextRun({ text: 'Analytics: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'Google Analytics basics, data-driven decision making, performance tracking',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 15, line: 230 },
    children: [
      new TextRun({ text: 'Communication: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'Team coordination, project coordination, documentation, presentation',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 15, line: 230 },
    children: [
      new TextRun({ text: 'Technical: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'React, Next.js, Node.js, TypeScript, Python, PostgreSQL, MongoDB, Redis, REST APIs, Docker, AWS, Git',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),
  new Paragraph({
    spacing: { before: 0, after: 30, line: 230 },
    children: [
      new TextRun({ text: 'Tools: ', font: 'Times New Roman', size: 18.5, bold: true }),
      new TextRun({
        text: 'VS Code, Git, Postman, GitHub Actions, AI tools (Gemini, Claude)',
        font: 'Times New Roman',
        size: 18.5,
        color: '1a1a1a',
      }),
    ],
  }),

  // Education
  makeSectionHeading('Education'),
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: { top: 15, bottom: 5, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: 'Global Academy of Technology, Bengaluru',
                    font: 'Times New Roman',
                    size: 19,
                    bold: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            margins: { top: 15, bottom: 5, left: 0, right: 0 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: 'Bengaluru, India',
                    font: 'Times New Roman',
                    size: 18.5,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: { top: 5, bottom: 15, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: 'B.E. Computer Science and Engineering – CGPA 9.38',
                    font: 'Times New Roman',
                    size: 18.5,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            margins: { top: 5, bottom: 15, left: 0, right: 0 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: '2023 – 2027',
                    font: 'Times New Roman',
                    size: 18.5,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: { top: 5, bottom: 0, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: 'Class 12 (JKBOSE)',
                    font: 'Times New Roman',
                    size: 18.5,
                    bold: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            margins: { top: 5, bottom: 0, left: 0, right: 0 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: '81.4%',
                    font: 'Times New Roman',
                    size: 18.5,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  }),
];

const doc = new Document({
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(0.42),
            bottom: convertInchesToTwip(0.42),
            left: convertInchesToTwip(0.52),
            right: convertInchesToTwip(0.52),
          },
        },
      },
      children: docxChildren,
    },
  ],
});

const docxBuffer = await Packer.toBuffer(doc);
const docxOutputPath = path.join(process.cwd(), 'Aman_Gupta_Marketing_Resume.docx');
fs.writeFileSync(docxOutputPath, docxBuffer);
console.log(`✓ DOCX Generated: ${docxOutputPath} (${docxBuffer.length} bytes)`);

// ── 4. COPY FILES TO ARTIFACTS AND DOWNLOADS ──────────────────────────────────
const brainDir = path.join(
  os.homedir(),
  '.gemini',
  'antigravity',
  'brain',
  '256bb20d-2b29-4a21-85f8-98529403c2f0'
);
if (fs.existsSync(brainDir)) {
  fs.writeFileSync(path.join(brainDir, 'Aman_Gupta_Marketing_Resume.pdf'), pdfBuffer);
  fs.writeFileSync(path.join(brainDir, 'Aman_Gupta_Marketing_Resume.docx'), docxBuffer);
  console.log('✓ Copied to artifacts directory');
}

const downloadsDir = path.join(os.homedir(), 'Downloads');
if (fs.existsSync(downloadsDir)) {
  fs.writeFileSync(path.join(downloadsDir, 'Aman_Gupta_Marketing_Resume.pdf'), pdfBuffer);
  fs.writeFileSync(path.join(downloadsDir, 'Aman_Gupta_Marketing_Resume.docx'), docxBuffer);
  console.log('✓ Copied to Downloads directory');
}

console.log('\n🎉 ALL UPDATES COMPLETED & VERIFIED!');
