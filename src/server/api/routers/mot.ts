import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
  getMotHistory,
  MotApiError,
  type MotResponse,
} from "~/server/api/clients/mot";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import type { db as dbInstance } from "~/server/db";
import { type MotHistoryCache, motHistoryCache } from "~/server/db/schema";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function normaliseReg(reg: string) {
  return reg.replaceAll(/\s/g, "").toUpperCase();
}

async function cachedMotLookup(
  db: typeof dbInstance,
  registrationNumber: string,
) {
  const reg = normaliseReg(registrationNumber);

  const cached = await db.query.motHistoryCache.findFirst({
    where: eq(motHistoryCache.registration, reg),
  });

  if (cached) {
    const age = Date.now() - cached.fetchedAt.getTime();
    if (age < CACHE_TTL_MS) {
      return cached.tests as unknown as MotResponse;
    }
  }

  let motData: MotResponse;
  try {
    motData = await getMotHistory(reg);
  } catch (error) {
    if (error instanceof MotApiError) {
      if (error.statusCode === 404) {
        throw new TRPCError({ code: "NOT_FOUND", message: error.message });
      }
      if (error.statusCode === 400) {
        throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message,
      });
    }
    throw error;
  }

  // The schema's tests column is typed as MotTest[] (stub), but we store
  // the full MotResponse object so all vehicle metadata is preserved.
  // The jsonb column faithfully round-trips whatever JSON we put in.
  const testsValue = motData as unknown as MotHistoryCache["tests"];

  await db
    .insert(motHistoryCache)
    .values({
      registration: reg,
      tests: testsValue,
      fetchedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: motHistoryCache.registration,
      set: {
        tests: testsValue,
        fetchedAt: new Date(),
      },
    });

  return motData;
}

export const motRouter = createTRPCRouter({
  getHistory: publicProcedure
    .input(z.object({ registrationNumber: z.string().min(1).max(8) }))
    .query(async ({ ctx, input }) => {
      return cachedMotLookup(ctx.db, input.registrationNumber);
    }),
});
