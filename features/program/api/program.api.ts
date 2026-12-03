import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { backendRequest } from "@/lib/api/backend-client";
import { parseResponse } from "@/lib/api/response-schema";
import { FALLBACK_PROGRAM } from "../lib/fallback";
import type { ProgramInfo } from "../lib/types";
import { programDtoSchema } from "./program.dto";
import { toProgramInfo } from "./program.mapper";

const PROGRAM_CACHE_TAG = "program";

export async function getProgram(): Promise<ProgramInfo> {
  "use cache";
  cacheTag(PROGRAM_CACHE_TAG);
  cacheLife("minutes");

  try {
    const data = await backendRequest<unknown>("/program", {
      timeoutMs: 5_000,
    });
    return toProgramInfo(parseResponse(programDtoSchema, data, "GET /program"));
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "[program] GET /program gagal, memakai data cadangan:",
      error,
    );
    return FALLBACK_PROGRAM;
  }
}
