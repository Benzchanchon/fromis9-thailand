import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { getAdminClient } from "./adminClient";

export type AdminSessionState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "signedOut" }
  | { status: "signedIn"; session: Session; isAdmin: boolean | null };

export function useAdminSession(): AdminSessionState {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let client: SupabaseClient;
    try {
      client = getAdminClient();
    } catch (error) {
      setSetupError(error instanceof Error ? error.message : String(error));
      return;
    }
    client.auth.getSession().then(({ data }) => setSession(data.session));
    // Only store the session here; Supabase advises against awaiting other
    // calls inside this callback.
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    setIsAdmin(null);
    if (!userId) return;
    let cancelled = false;
    getAdminClient()
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!cancelled) setIsAdmin(!error && data !== null);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (setupError) return { status: "error", message: setupError };
  if (session === undefined) return { status: "loading" };
  if (session === null) return { status: "signedOut" };
  return { status: "signedIn", session, isAdmin };
}
