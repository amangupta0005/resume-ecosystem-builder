"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  toggleProjectInclusionSchema,
  reorderResumeProjectsSchema,
  swapResumeProjectsSchema,
  saveBulletOverrideSchema,
  revertBulletOverrideSchema,
  duplicateResumeConfigSchema,
} from "@/features/resumes/validations/resumeConfig";
import { invalidateAllResumeCaches } from "@/lib/redis";

export type ResumeActionResult = {
  success: boolean;
  message?: string;
};

export async function toggleProjectInclusionAction(
  resumeConfigId: string,
  projectId: string,
  included: boolean,
): Promise<ResumeActionResult> {
  const parsed = toggleProjectInclusionSchema.safeParse({
    resumeConfigId,
    projectId,
    included,
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid project toggle data." };
  }

  try {
    const configId = parsed.data.resumeConfigId;
    const targetProjectId = parsed.data.projectId;
    const nextIncluded = parsed.data.included;

    // 1. Fetch all ResumeProjects for this config
    const allRPs = await prisma.resumeProject.findMany({
      where: { resumeConfigId: configId },
      orderBy: { order: "asc" },
    });

    // 2. Partition into included vs excluded
    const includedRPs: typeof allRPs = [];
    const excludedRPs: typeof allRPs = [];

    for (const rp of allRPs) {
      const isTarget = rp.projectId === targetProjectId;
      const isInc = isTarget ? nextIncluded : rp.included;
      if (isInc) {
        includedRPs.push(rp);
      } else {
        excludedRPs.push(rp);
      }
    }

    // 3. Step A: Shift all orders to negative values in 1 atomic query to prevent unique constraint collisions
    await prisma.$executeRawUnsafe(`
      UPDATE "ResumeProject"
      SET "order" = -("order" + 10000)
      WHERE "resumeConfigId" = '${configId}'
    `);

    // 4. Step B: Update orders and included status in 1 fast atomic CASE query
    const orderCases: string[] = [];
    const includedCases: string[] = [];

    includedRPs.forEach((rp, idx) => {
      orderCases.push(`WHEN '${rp.id}' THEN ${idx}`);
      includedCases.push(`WHEN '${rp.id}' THEN true`);
    });

    excludedRPs.forEach((rp, idx) => {
      orderCases.push(`WHEN '${rp.id}' THEN ${includedRPs.length + idx}`);
      includedCases.push(`WHEN '${rp.id}' THEN false`);
    });

    const updateSql = `
      UPDATE "ResumeProject"
      SET 
        "order" = CASE "id" ${orderCases.join(" ")} ELSE 0 END,
        "included" = CASE "id" ${includedCases.join(" ")} ELSE false END
      WHERE "resumeConfigId" = '${configId}'
    `;

    await prisma.$executeRawUnsafe(updateSql);

    await invalidateAllResumeCaches();
    try {
      revalidatePath("/resumes", "layout");
      revalidatePath(`/resumes/[domain]/[configId]`, "page");
      revalidatePath(`/resumes/[domain]/[configId]/preview`, "page");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Failed to toggle project inclusion:", error);
    return { success: false, message: "Failed to update project inclusion." };
  }
}

export async function reorderResumeProjectsAction(
  resumeConfigId: string,
  projectIds: string[],
): Promise<ResumeActionResult> {
  const parsed = reorderResumeProjectsSchema.safeParse({
    resumeConfigId,
    projectIds,
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid project reordering data." };
  }

  try {
    const configId = parsed.data.resumeConfigId;
    const orderedProjectIds = parsed.data.projectIds;
    const orderedSet = new Set(orderedProjectIds);

    // 1. Fetch ALL ResumeProject rows for this config
    const allRPs = await prisma.resumeProject.findMany({
      where: { resumeConfigId: configId },
      orderBy: { order: "asc" },
    });

    const remainingRPs = allRPs.filter((rp) => !orderedSet.has(rp.projectId));

    // 2. Step A: Shift all orders to negative values in 1 atomic query to prevent unique constraint collisions
    await prisma.$executeRawUnsafe(`
      UPDATE "ResumeProject"
      SET "order" = -("order" + 10000)
      WHERE "resumeConfigId" = '${configId}'
    `);

    // 3. Step B: Update orders and included status in 1 fast atomic CASE query
    const orderCases: string[] = [];
    const includedCases: string[] = [];

    orderedProjectIds.forEach((pId, idx) => {
      const rp = allRPs.find((r) => r.projectId === pId);
      if (rp) {
        orderCases.push(`WHEN '${rp.id}' THEN ${idx}`);
        includedCases.push(`WHEN '${rp.id}' THEN true`);
      }
    });

    remainingRPs.forEach((rp, idx) => {
      orderCases.push(`WHEN '${rp.id}' THEN ${orderedProjectIds.length + idx}`);
      includedCases.push(`WHEN '${rp.id}' THEN false`);
    });

    const updateSql = `
      UPDATE "ResumeProject"
      SET 
        "order" = CASE "id" ${orderCases.join(" ")} ELSE 0 END,
        "included" = CASE "id" ${includedCases.join(" ")} ELSE false END
      WHERE "resumeConfigId" = '${configId}'
    `;

    await prisma.$executeRawUnsafe(updateSql);

    await invalidateAllResumeCaches();
    try {
      revalidatePath("/resumes", "layout");
      revalidatePath(`/resumes/[domain]/[configId]`, "page");
      revalidatePath(`/resumes/[domain]/[configId]/preview`, "page");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Failed to reorder projects:", error);
    return { success: false, message: "Failed to save project order." };
  }
}

export async function swapResumeProjectsAction(
  resumeConfigId: string,
  includedProjectId: string,
  excludedProjectId: string,
): Promise<ResumeActionResult> {
  const parsed = swapResumeProjectsSchema.safeParse({
    resumeConfigId,
    includedProjectId,
    excludedProjectId,
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid project swap data." };
  }

  try {
    const configId = parsed.data.resumeConfigId;
    const incId = parsed.data.includedProjectId;
    const excId = parsed.data.excludedProjectId;

    // 1. Fetch all ResumeProjects for this config
    const allRPs = await prisma.resumeProject.findMany({
      where: { resumeConfigId: configId },
      orderBy: { order: "asc" },
    });

    const includedRP = allRPs.find((rp) => rp.projectId === incId);
    const excludedRP = allRPs.find((rp) => rp.projectId === excId);

    if (!includedRP || !excludedRP) {
      return { success: false, message: "Projects not found in resume configuration." };
    }

    // 2. Build the new ordered list of included project IDs:
    // Replace includedProjectId with excludedProjectId in its exact slot
    const currentlyIncluded = allRPs.filter((rp) => rp.included);
    const newIncludedProjectIds = currentlyIncluded.map((rp) =>
      rp.projectId === incId ? excId : rp.projectId,
    );

    if (!newIncludedProjectIds.includes(excId)) {
      newIncludedProjectIds.push(excId);
    }

    const remainingRPs = allRPs.filter(
      (rp) => !newIncludedProjectIds.includes(rp.projectId),
    );

    // 3. Step A: Shift all orders to negative values in 1 atomic query to prevent unique constraint collisions
    await prisma.$executeRawUnsafe(`
      UPDATE "ResumeProject"
      SET "order" = -("order" + 10000)
      WHERE "resumeConfigId" = '${configId}'
    `);

    // 4. Step B: Assign exact non-negative orders in 1 atomic CASE query
    const orderCases: string[] = [];
    const includedCases: string[] = [];

    newIncludedProjectIds.forEach((pId, idx) => {
      const rp = allRPs.find((r) => r.projectId === pId);
      if (rp) {
        orderCases.push(`WHEN '${rp.id}' THEN ${idx}`);
        includedCases.push(`WHEN '${rp.id}' THEN true`);
      }
    });

    remainingRPs.forEach((rp, idx) => {
      orderCases.push(`WHEN '${rp.id}' THEN ${newIncludedProjectIds.length + idx}`);
      includedCases.push(`WHEN '${rp.id}' THEN false`);
    });

    const updateSql = `
      UPDATE "ResumeProject"
      SET 
        "order" = CASE "id" ${orderCases.join(" ")} ELSE 0 END,
        "included" = CASE "id" ${includedCases.join(" ")} ELSE false END
      WHERE "resumeConfigId" = '${configId}'
    `;

    await prisma.$executeRawUnsafe(updateSql);

    await invalidateAllResumeCaches();
    try {
      revalidatePath("/resumes", "layout");
      revalidatePath(`/resumes/[domain]/[configId]`, "page");
      revalidatePath(`/resumes/[domain]/[configId]/preview`, "page");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Failed to swap projects:", error);
    return { success: false, message: "Failed to swap projects." };
  }
}

export async function saveBulletOverrideAction(
  resumeConfigId: string,
  bulletId: string,
  text: string,
): Promise<ResumeActionResult> {
  const parsed = saveBulletOverrideSchema.safeParse({
    resumeConfigId,
    bulletId,
    text,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid bullet override data.",
    };
  }

  try {
    await prisma.resumeBulletOverride.upsert({
      where: {
        resumeConfigId_bulletId: {
          resumeConfigId: parsed.data.resumeConfigId,
          bulletId: parsed.data.bulletId,
        },
      },
      update: {
        text: parsed.data.text,
      },
      create: {
        resumeConfigId: parsed.data.resumeConfigId,
        bulletId: parsed.data.bulletId,
        text: parsed.data.text,
      },
    });

    await invalidateAllResumeCaches();
    revalidatePath("/resumes", "layout");
    return { success: true };
  } catch (error) {
    console.error("Failed to save bullet override:", error);
    return { success: false, message: "Failed to save bullet customization." };
  }
}

export async function revertBulletOverrideAction(
  resumeConfigId: string,
  bulletId: string,
): Promise<ResumeActionResult> {
  const parsed = revertBulletOverrideSchema.safeParse({
    resumeConfigId,
    bulletId,
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid revert data." };
  }

  try {
    await prisma.resumeBulletOverride.deleteMany({
      where: {
        resumeConfigId: parsed.data.resumeConfigId,
        bulletId: parsed.data.bulletId,
      },
    });

    await invalidateAllResumeCaches();
    revalidatePath("/resumes", "layout");
    return { success: true };
  } catch (error) {
    console.error("Failed to revert bullet override:", error);
    return { success: false, message: "Failed to revert bullet to master." };
  }
}

export async function duplicateResumeConfigAction(
  sourceConfigId: string,
  newVariantName: string
): Promise<{ success: boolean; newConfigId?: string; message?: string }> {
  const parsed = duplicateResumeConfigSchema.safeParse({
    sourceConfigId,
    newVariantName,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid variant duplication data.",
    };
  }

  try {
    const sourceConfig = await prisma.resumeConfig.findUnique({
      where: { id: parsed.data.sourceConfigId },
      include: {
        projects: true,
        bulletOverrides: true,
      },
    });

    if (!sourceConfig) {
      return { success: false, message: "Source resume config not found." };
    }

    const newConfig = await prisma.resumeConfig.create({
      data: {
        domainId: sourceConfig.domainId,
        variantName: parsed.data.newVariantName,
        isDefault: false,
        title: sourceConfig.title,
        summary: sourceConfig.summary,
        skills: sourceConfig.skills ?? undefined,
        projects: {
          create: sourceConfig.projects.map((p) => ({
            projectId: p.projectId,
            included: p.included,
            order: p.order,
          })),
        },
        bulletOverrides: {
          create: sourceConfig.bulletOverrides.map((bo) => ({
            bulletId: bo.bulletId,
            text: bo.text,
          })),
        },
      },
    });

    await invalidateAllResumeCaches();
    revalidatePath("/resumes", "layout");
    return { success: true, newConfigId: newConfig.id };
  } catch (error) {
    console.error("Failed to duplicate resume config:", error);
    return { success: false, message: "Failed to duplicate resume variant." };
  }
}
