import { hasSupabase } from "@/lib/supabase/server";
import { demoRepo } from "./demo";
import type { Repo } from "./repo";
import { supabaseRepo } from "./supabase";

/** Supabase when its keys are set (see .env.example), otherwise the demo store on the seed cars. */
export const repo: Repo = hasSupabase ? supabaseRepo : demoRepo;
