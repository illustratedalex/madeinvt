import { getSupabaseClient } from "@/lib/supabase/client";
import type { FeatureFlag, FeatureFlagKey } from "@/types/FeatureFlag";

function mapFeatureFlag(row: any): FeatureFlag {
  return {
    key: row.key,
    label: row.label,
    description: row.description,
    enabled: row.enabled,
    environment: row.environment,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

let cachedFlags: { expiresAt: number; flags: FeatureFlag[] } | null = null;
const FEATURE_FLAG_CACHE_MS = 60_000;

export async function getFeatureFlags(): Promise<FeatureFlag[]> {
  if (cachedFlags && cachedFlags.expiresAt > Date.now()) {
    return cachedFlags.flags.map((flag) => ({ ...flag }));
  }

  const client: any = getSupabaseClient();
  const { data, error } = await client.from("feature_flags").select("*").is("archived_at", null).order("key", { ascending: true });
  if (error || !data) {
    throw new Error(`Failed to fetch feature flags from Supabase: ${error?.message ?? "unknown error"}`);
  }
  const flags = data.map(mapFeatureFlag);
  cachedFlags = { expiresAt: Date.now() + FEATURE_FLAG_CACHE_MS, flags };
  return flags.map((flag: FeatureFlag) => ({ ...flag }));
}

export async function getFeatureFlag(key: FeatureFlagKey): Promise<FeatureFlag | null> {
  const flags = await getFeatureFlags();
  return flags.find((flag) => flag.key === key) ?? null;
}

export async function isFeatureEnabled(key: FeatureFlagKey): Promise<boolean> {
  const flag = await getFeatureFlag(key);
  return Boolean(flag?.enabled);
}

export async function updateFeatureFlag(key: FeatureFlagKey, enabled: boolean): Promise<FeatureFlag | null> {
  const client: any = getSupabaseClient();
  const { data, error } = await client
    .from("feature_flags")
    .update({ enabled, updated_at: new Date().toISOString() })
    .eq("key", key)
    .is("archived_at", null)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update feature flag in Supabase: ${error.message}`);
  }
  cachedFlags = null;
  return data ? mapFeatureFlag(data) : null;
}

export const supabaseFeatureFlagRepository = {
  getFeatureFlags,
  getFeatureFlag,
  isFeatureEnabled,
  updateFeatureFlag,
};
