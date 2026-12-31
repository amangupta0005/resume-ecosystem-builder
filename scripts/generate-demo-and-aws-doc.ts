import fs from "fs";
import path from "path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  convertInchesToTwip,
} from "docx";

const FONT = "Calibri";
const PRIMARY_COLOR = "0D3B66";
const TEXT_COLOR = "222222";
const MUTED_COLOR = "555555";
const CODE_BG = "F4F5F7";

function h1(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 120 },
    border: {
      bottom: {
        color: PRIMARY_COLOR,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 12,
      },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT,
        size: 28, // 14pt
        color: PRIMARY_COLOR,
      }),
    ],
  });
}

function h2(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT,
        size: 23, // 11.5pt
        color: "1F4E79",
      }),
    ],
  });
}

function h3(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 140, after: 60 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT,
        size: 21, // 10.5pt
        color: "333333",
      }),
    ],
  });
}

function p(text: string, bold = false, italics = false): Paragraph {
  return new Paragraph({
    spacing: { after: 100 },
    children: [
      new TextRun({
        text,
        bold,
        italics,
        font: FONT,
        size: 21, // 10.5pt
        color: TEXT_COLOR,
      }),
    ],
  });
}

function bullet(text: string, boldPrefix = "", level = 0): Paragraph {
  const children: TextRun[] = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix + " ",
        bold: true,
        font: FONT,
        size: 21,
        color: TEXT_COLOR,
      })
    );
  }
  children.push(
    new TextRun({
      text,
      font: FONT,
      size: 21,
      color: TEXT_COLOR,
    })
  );

  return new Paragraph({
    bullet: { level },
    spacing: { after: 60 },
    children,
  });
}

function codeBlock(code: string): Paragraph {
  return new Paragraph({
    spacing: { before: 80, after: 120 },
    shading: { type: ShadingType.CLEAR, fill: CODE_BG },
    children: [
      new TextRun({
        text: code,
        font: "Consolas",
        size: 19, // 9.5pt
        color: "111111",
      }),
    ],
  });
}

function speechBox(speakerLabel: string, speechText: string): Paragraph {
  return new Paragraph({
    spacing: { before: 80, after: 120 },
    border: {
      left: {
        color: "2E75B6",
        space: 6,
        style: BorderStyle.SINGLE,
        size: 18,
      },
    },
    shading: { type: ShadingType.CLEAR, fill: "F0F4F8" },
    children: [
      new TextRun({
        text: `${speakerLabel}: `,
        bold: true,
        font: FONT,
        size: 21,
        color: "1B365D",
      }),
      new TextRun({
        text: `"${speechText}"`,
        italics: true,
        font: FONT,
        size: 21,
        color: "222222",
      }),
    ],
  });
}

async function main() {
  const children: (Paragraph | Table)[] = [];

  // ==================== COVER / HEADER ====================
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: 80 },
      children: [
        new TextRun({
          text: "PROJECT WALKTHROUGH VIDEO SCRIPT & AWS CONFIGURATION GUIDE",
          bold: true,
          font: FONT,
          size: 32,
          color: PRIMARY_COLOR,
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [
        new TextRun({
          text: "Aman Gupta | Candidate Technical Submission | Bengaluru, India",
          bold: true,
          font: FONT,
          size: 22,
          color: MUTED_COLOR,
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 260 },
      border: {
        bottom: { color: "CCCCCC", style: BorderStyle.SINGLE, size: 6 },
      },
      children: [
        new TextRun({
          text: "Projects Covered: QuickGPT (AI Chatbot) • Resume Ecosystem Builder (ATS Engine) • CryptoStack (WebSockets Tracker)",
          italics: true,
          font: FONT,
          size: 20,
          color: "666666",
        }),
      ],
    })
  );

  // ==================== SECTION 1: AWS CONFIG EXPORT ====================
  children.push(h1("SECTION 1: AWS CLOUD CONFIGURATION EXPORT GUIDE"));

  children.push(
    p(
      "The interviewer requested the AWS configuration export to verify that your projects are actively deployed on real AWS infrastructure rather than localhost, and to review your systems design (instance sizing, security group ports, and volume allocation)."
    )
  );

  children.push(h2("1.1 Recommended Method: Export via AWS CloudShell (No Local Setup Required)"));
  children.push(
    p(
      "AWS CloudShell provides a pre-authenticated browser terminal with the AWS CLI and credentials already configured. This avoids configuring access keys on your local Windows PC."
    )
  );

  children.push(bullet("Log in to the AWS Management Console.", "Step 1:"));
  children.push(bullet("In the top-right toolbar, click the CloudShell icon (looks like `>_`). Wait 30 seconds for your shell to boot.", "Step 2:"));
  children.push(bullet("Open your EC2 Instances page in another tab, and copy your Instance IDs (e.g. `i-0123456789abcdef0`) and Region (e.g. `ap-south-1` or `eu-north-1`).", "Step 3:"));
  children.push(bullet("Create the export script in CloudShell by typing: `nano export-aws-config.sh`", "Step 4:"));
  children.push(bullet("Paste the shell script provided below, press `Ctrl+O`, hit `Enter`, and press `Ctrl+X` to save and exit.", "Step 5:"));
  children.push(bullet("Make the script executable: `chmod +x export-aws-config.sh`", "Step 6:"));

  children.push(h2("1.2 The Export Shell Script (export-aws-config.sh)"));
  children.push(
    codeBlock(
`#!/usr/bin/env bash
# Usage: ./export-aws-config.sh <instance-id> <region> <project-name>
set -euo pipefail

INSTANCE_ID="\${1:?instance id required}"
REGION="\${2:?region required}"
NAME="\${3:?project name required}"

OUT="aws-export/\${NAME}"
mkdir -p "$OUT"

echo "1/6 Exporting instance details..."
aws ec2 describe-instances --region "$REGION" --instance-ids "$INSTANCE_ID" \\
  --query 'Reservations[0].Instances[0]' --output json > "$OUT/instance.json"

echo "2/6 Exporting security groups..."
SG_IDS=$(aws ec2 describe-instances --region "$REGION" --instance-ids "$INSTANCE_ID" \\
  --query 'Reservations[0].Instances[0].SecurityGroups[].GroupId' --output text)
aws ec2 describe-security-groups --region "$REGION" --group-ids $SG_IDS \\
  --output json > "$OUT/security-groups.json"

echo "3/6 Exporting storage volumes..."
aws ec2 describe-volumes --region "$REGION" \\
  --filters "Name=attachment.instance-id,Values=$INSTANCE_ID" \\
  --output json > "$OUT/volumes.json"

echo "4/6 Exporting elastic IP bindings..."
aws ec2 describe-addresses --region "$REGION" \\
  --filters "Name=instance-id,Values=$INSTANCE_ID" \\
  --output json > "$OUT/elastic-ip.json"

echo "5/6 Exporting launch template data..."
aws ec2 get-launch-template-data --region "$REGION" --instance-id "$INSTANCE_ID" \\
  --query 'LaunchTemplateData' --output json > "$OUT/launch-template-data.json"

echo "6/6 Redacting sensitive fields and account IDs..."
for f in "$OUT"/*.json; do
  sed -E -i.bak \\
    -e 's/"UserData": *"[^"]*"/"UserData": "REDACTED"/' \\
    -e 's/"KeyName": *"[^"]*"/"KeyName": "REDACTED"/' \\
    -e 's/[0-9]{12}/123456789012/g' "$f"
  rm -f "$f.bak"
done

cat > "$OUT/SUMMARY.md" <<EOF
# \${NAME} - EC2 Export
- Region: \${REGION}
- Exported: $(date -u +"%Y-%m-%d %H:%M UTC")
- Files: instance.json, security-groups.json, volumes.json, elastic-ip.json, launch-template-data.json
- Redacted: account IDs, key pair name, user-data
EOF

echo "Done! Configuration safely exported to $OUT/"`
    )
  );

  children.push(h2("1.3 Running the Export for Both Projects"));
  children.push(p("Execute the commands in CloudShell for both QuickGPT and Resume Builder:"));
  children.push(
    codeBlock(
`./export-aws-config.sh <QuickGPT_Instance_ID> <your_region> quickgpt
./export-aws-config.sh <ResumeBuilder_Instance_ID> <your_region> resume-builder`
    )
  );

  children.push(h2("1.4 Verifying Redaction and Downloading"));
  children.push(
    bullet(
      "Verify that no private secrets or access keys leaked by running: `grep -rniE 'secret|password|token|AKIA' aws-export/`. It should return zero matches.",
      "Check 1:"
    )
  );
  children.push(
    bullet(
      "Zip the results: `zip -r aws-export.zip aws-export/`",
      "Check 2:"
    )
  );
  children.push(
    bullet(
      "In the top-right CloudShell menu, click Actions -> Download file, type `aws-export.zip`, and save it to your computer.",
      "Check 3:"
    )
  );

  // ==================== SECTION 2: PRE-RECORDING CHECKLIST ====================
  children.push(h1("SECTION 2: PRE-RECORDING CHECKLIST (BEFORE YOU HIT RECORD)"));

  children.push(
    bullet("Have the live app open at `https://quick-gpt-smoky.vercel.app` in incognito or signed-in state.", "Browser Tab 1 (QuickGPT):")
  );
  children.push(
    bullet("Have the live platform open at `https://resume-ecosystem-builder.vercel.app` showing your domain cards.", "Browser Tab 2 (Resume Builder):")
  );
  children.push(
    bullet("Have the live app open at `https://frontend-phi-ten-11.vercel.app` with live price feeds loaded.", "Browser Tab 3 (CryptoStack):")
  );
  children.push(
    bullet("Have your GitHub profile (`https://github.com/amangupta0005`) or project repos ready.", "Browser Tab 4 (GitHub):")
  );
  children.push(
    bullet("Open a terminal connected via SSH to your EC2 instance so you can run `docker ps` and `docker stats` smoothly.", "Terminal Window:")
  );
  children.push(
    bullet("Zoom your browser window to 110% or 125% so text and charts are crisp and readable on 1080p.", "Display Settings:")
  );
  children.push(
    bullet("Ensure `.env` files or terminal history containing database connection strings are closed.", "Privacy Check:")
  );

  // ==================== SECTION 3: DEMO VIDEO SCRIPT ====================
  children.push(h1("SECTION 3: COMPLETE 9-MINUTE DEMO VIDEO SCRIPT"));

  children.push(h2("3.1 Introduction (0:00 – 0:35)"));
  children.push(p("Visual on Screen: Full-screen webcam or your GitHub Portfolio overview."));
  children.push(
    speechBox(
      "Aman Speaks",
      "Hi [Interviewer's Name], I'm Aman Gupta, a final-year Computer Science student at Global Academy of Technology in Bengaluru. In this walkthrough, I will present three production systems I engineered and deployed end-to-end on AWS: QuickGPT, Resume Ecosystem Builder, and CryptoStack. For each system, I'll walk you through the real-world problem, demonstrate the live deployed application, discuss the architectural decisions, and highlight a core engineering challenge I solved."
    )
  );

  children.push(h2("3.2 Project 1: QuickGPT – AI Chatbot Platform (0:35 – 3:30)"));
  children.push(h3("A. The Problem & Overview (0:35 – 1:00)"));
  children.push(p("Visual on Screen: Switch to Browser Tab 1 (QuickGPT Landing Page)."));
  children.push(
    speechBox(
      "Aman Speaks",
      "The goal with QuickGPT was to build a production-grade AI platform rather than a simple wrapper—integrating multimodal AI, secure authentication, media pipelines, and automated monetization."
    )
  );

  children.push(h3("B. Live Feature Demonstration (1:00 – 2:00)"));
  children.push(
    p(
      "Visual on Screen: Sign in using Google OAuth -> Send a prompt to Gemini Flash -> Upload an image and ask a question about it -> Show community gallery -> Click Upgrade/Stripe modal."
    )
  );
  children.push(
    speechBox(
      "Aman Speaks",
      "On the live application, I'll authenticate using Google OAuth 2.0. As you can see, sessions are handled smoothly with JWTs. When I submit a prompt, Gemini 2.5 Flash streams the response with sub-second latency. Next, I'll upload an image. The client uploads the asset to ImageKit SDK for automated CDN optimization, while Gemini processes the multimodal tokens. Users can share results to the public community gallery, and we have Stripe integrated for subscription checkout."
    )
  );

  children.push(h3("C. Architecture & Hard Problem: Token Blacklisting with Redis (2:00 – 2:45)"));
  children.push(
    p("Visual on Screen: Show VS Code file or architecture diagram highlighting the Auth Middleware & Redis tier.")
  );
  children.push(
    speechBox(
      "Aman Speaks",
      "Architecturally, this runs React on the frontend, an Nginx reverse proxy with Let's Encrypt SSL, a Node/Express API, MongoDB Atlas, and Redis. The hardest challenge was token invalidation with stateless JWTs. Usually, a JWT cannot be revoked until it expires. When a user clicks logout, I push the JWT signature into a Redis token blacklist with a TTL matching the token's remaining lifetime. Any incoming authenticated request checks Redis first; if blacklisted, it is rejected immediately, preventing session hijacking."
    )
  );

  children.push(h3("D. Production Infrastructure (2:45 – 3:30)"));
  children.push(p("Visual on Screen: Switch to Terminal and run: `docker ps` showing quickgpt, nginx, and redis."));
  children.push(
    speechBox(
      "Aman Speaks",
      "Everything runs containerized with Docker on an AWS EC2 instance managed by GitHub Actions CI/CD. Next, I plan to integrate localized vector caching to eliminate redundant LLM calls."
    )
  );

  children.push(h2("3.3 Project 2: Resume Ecosystem Builder – Multi-Variant ATS Engine (3:30 – 6:30)"));
  children.push(h3("A. The Problem & Overview (3:30 – 3:55)"));
  children.push(p("Visual on Screen: Switch to Browser Tab 2 (Resume Ecosystem Builder Dashboard)."));
  children.push(
    speechBox(
      "Aman Speaks",
      "Next is the Resume Ecosystem Builder. Job applications require role-specific resumes—an AI engineer resume needs different keywords than a Full-Stack or Systems resume. But maintaining multiple Word documents leads to desynchronization. I built a platform that maintains a centralized catalog of projects and bullets, dynamically generating ATS-compliant domain variants."
    )
  );

  children.push(h3("B. Live Feature Demonstration (3:55 – 5:00)"));
  children.push(
    p(
      "Visual on Screen: Switch domains (Full-Stack vs AI/ML) -> Drag and drop to reorder projects -> Edit a bullet and show real-time action verb highlighting -> Click Job Description Match modal -> Click Download .docx and Export Markdown."
    )
  );
  children.push(
    speechBox(
      "Aman Speaks",
      "Here in the configurator, when I switch between domains, the included projects and bullet overrides update instantly. I can drag and drop projects to change their order on the resume using @hello-pangea/dnd. Notice the ATS keyword highlighter—it audits engineering verbs and tech skills in real time. We also have an integrated hybrid ATS engine that checks job descriptions against the resume and generates categorized skill gaps. Finally, with one click, it exports a clean single-column ATS Word document or markdown formatted for LLMs."
    )
  );

  children.push(h3("C. Hard Problem: Negative-Index Transaction Reordering (5:00 – 5:50)"));
  children.push(
    p("Visual on Screen: Show Prisma transaction code in VS Code or illustrate the negative index concept.")
  );
  children.push(
    speechBox(
      "Aman Speaks",
      "The hardest technical problem here was database reordering with unique constraints. In PostgreSQL, project order has a unique constraint. If you move item 1 to item 2, PostgreSQL throws a duplicate key error because position 2 is already occupied. To solve this, I engineered a negative-indexing staging pattern inside an atomic Prisma $transaction. Moving items temporarily to negative indices like -1 and -2 vacates positive slots without constraint collisions, before writing their final positions."
    )
  );

  children.push(h3("D. Production Infrastructure & 2GB Swap (5:50 – 6:30)"));
  children.push(p("Visual on Screen: Switch to Terminal and run: `free -h` showing the 2GB swap file and `docker ps`."));
  children.push(
    speechBox(
      "Aman Speaks",
      "This is built on Next.js 14 App Router, PostgreSQL via Prisma, and Redis 7. To run on an AWS EC2 Free Tier instance with only 1GB RAM, I used Next.js standalone multi-stage Docker builds to reduce the container footprint to ~130MB, and added a 2GB disk swap file to prevent out-of-memory crashes during builds."
    )
  );

  children.push(h2("3.4 Project 3: CryptoStack – Real-Time Crypto Tracker (6:30 – 9:00)"));
  children.push(h3("A. The Problem & Overview (6:30 – 6:55)"));
  children.push(p("Visual on Screen: Switch to Browser Tab 3 (CryptoStack Live Dashboard)."));
  children.push(
    speechBox(
      "Aman Speaks",
      "My third project is CryptoStack, a real-time cryptocurrency intelligence platform providing live price charts, multi-user community chat, and portfolio tracking while operating under strict memory constraints."
    )
  );

  children.push(h3("B. Live Feature Demonstration (6:55 – 7:45)"));
  children.push(
    p(
      "Visual on Screen: Show the live price tickers ticking -> Interact with historical line chart -> Send a chat message in the community chatbox -> Open portfolio view."
    )
  );
  children.push(
    speechBox(
      "Aman Speaks",
      "On the live dashboard, crypto prices update in real-time over Socket.io connections. Users can interact with responsive historical price charts rendered via Recharts. There is an integrated real-time WebSocket chat room where traders can discuss market trends without page reloads, and users can track holdings in their personalized portfolio calculator."
    )
  );

  children.push(h3("C. Hard Problem: API Rate Limits & WebSockets UI Throttling (7:45 – 8:30)"));
  children.push(p("Visual on Screen: Switch to Terminal and run: `docker stats --no-stream` showing memory usage ~82MB."));
  children.push(
    speechBox(
      "Aman Speaks",
      "Two major challenges here were CoinGecko API rate limits and WebSockets UI lag. External crypto APIs have strict rate limits. I placed a Redis caching layer in front of external APIs, serving cached market data across all connected clients. To prevent the browser from stuttering with high-frequency WebSocket ticks, I batched incoming price updates and memoized React chart components so only changed numbers re-rendered. As you can see in docker stats, the entire production stack runs within an ultra-lean 82 MiB footprint."
    )
  );

  children.push(h3("D. Production Infrastructure (8:30 – 9:00)"));
  children.push(p("Visual on Screen: Show DuckDNS sync service or systemd status in terminal."));
  children.push(
    speechBox(
      "Aman Speaks",
      "The server runs on AWS EC2 behind an Nginx reverse proxy with automated Let's Encrypt certificates and a systemd boot service for zero-touch restarts."
    )
  );

  children.push(h2("3.5 Infrastructure Summary & Conclusion (9:00 – 9:30)"));
  children.push(p("Visual on Screen: Show the aws-export folder and your webcam."));
  children.push(
    speechBox(
      "Aman Speaks",
      "In the submission package, I've included the sanitized AWS EC2 export files covering our instance configurations, security groups, and storage volumes, alongside the deployment documentation. I really enjoyed building these systems from backend architecture to production deployment, and I'm eager to bring this full-stack problem-solving mindset to your team. Thank you for your time, and I look forward to hearing your thoughts!"
    )
  );

  // ==================== SECTION 4: SUBMISSION TEMPLATES ====================
  children.push(h1("SECTION 4: SUBMISSION EMAIL & VIDEO DESCRIPTION"));

  children.push(h2("4.1 Ready-to-Send Email Template to the Recruiter / Interviewer"));
  children.push(
    codeBlock(
`Subject: Technical Demo Video & AWS Infrastructure Export — Aman Gupta

Dear [Interviewer Name],

Thank you for the insightful conversation yesterday. As requested, I have put together the demonstration video covering all three projects alongside the AWS infrastructure configuration exports.

1. Project Walkthrough Video (Loom / YouTube Unlisted):
* Link: [Insert your video link here]
* Timestamps:
  - 0:00 — Introduction & Overview
  - 0:35 — QuickGPT (Live Demo, Architecture, Redis Token Blacklisting)
  - 3:30 — Resume Ecosystem Builder (Live Demo, Prisma Negative-Index Reordering, Standalone Docker)
  - 6:30 — CryptoStack (Live Demo, WebSocket Throttling, 82 MiB Memory Optimization)
  - 9:00 — AWS Deployment & Infrastructure Summary

2. AWS Infrastructure & Configuration Export:
* Attached: aws-export.zip (Contains sanitized EC2 instance metadata, security group rules, storage volumes, and deployment documentation for QuickGPT and Resume Ecosystem Builder).

3. Live Deployments & Source Code:
* QuickGPT: https://quick-gpt-smoky.vercel.app | https://github.com/amangupta0005/QuickGpt
* Resume Ecosystem Builder: https://resume-ecosystem-builder.vercel.app | https://github.com/amangupta0005/resume-ecosystem-builder
* CryptoStack: https://frontend-phi-ten-11.vercel.app | https://github.com/amangupta0005/crypto-project

Please let me know if you have any questions or if you'd like me to dive deeper into any specific technical decisions.

Best regards,
Aman Gupta
+91 7006450243 | ag7921676@gmail.com`
    )
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(0.8),
              bottom: convertInchesToTwip(0.8),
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
  const targetPath = path.join(
    process.cwd(),
    "Aman_Gupta_Project_Demo_Script_and_AWS_Config.docx"
  );
  fs.writeFileSync(targetPath, buffer);
  console.log(`Generated DOCX successfully at: ${targetPath}`);

  // Also copy to brain artifacts directory
  const artifactDir =
    "C:\\Users\\amang\\.gemini\\antigravity\\brain\\256bb20d-2b29-4a21-85f8-98529403c2f0";
  if (fs.existsSync(artifactDir)) {
    const artifactPath = path.join(
      artifactDir,
      "Aman_Gupta_Project_Demo_Script_and_AWS_Config.docx"
    );
    fs.writeFileSync(artifactPath, buffer);
    console.log(`Copied DOCX to artifact directory: ${artifactPath}`);
  }
}

main().catch(console.error);
