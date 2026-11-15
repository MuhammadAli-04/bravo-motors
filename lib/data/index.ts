import { demoRepo } from "./demo";
import type { Repo } from "./repo";

/** Demo build: the file-backed store. A Supabase repo can be dropped in here later. */
export const repo: Repo = demoRepo;
export * from "./queries";
