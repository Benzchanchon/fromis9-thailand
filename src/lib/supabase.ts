import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

// Created on first use so a missing variable shows the page's error state
// instead of crashing the whole app while modules load.
export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL?.trim();
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
    if (!url || !key) {
      throw new Error(
        "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY",
      );
    }
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

const requestTimeoutMs = 15000;

/** Cancels on navigation/unmount, and gives up after 15 seconds. */
export function withTimeout(signal: AbortSignal) {
  // Not AbortSignal.any(): Safari only supports it from 17.4.
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  signal.addEventListener("abort", abort, { once: true });
  window.setTimeout(abort, requestTimeoutMs);
  return controller.signal;
}

/** Unwraps a Supabase result, turning its error value into a thrown error. */
export function unwrap<T>(result: {
  data: T;
  error: { message: string } | null;
}): NonNullable<T> {
  if (result.error) throw new Error(result.error.message);
  if (result.data === null || result.data === undefined) {
    throw new Error("Supabase returned no data");
  }
  return result.data;
}
