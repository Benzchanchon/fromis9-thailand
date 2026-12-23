import { memberImagePositions } from "../data/mediaOverrides";
import { getSupabase, unwrap, withTimeout } from "../lib/supabase";
import type { FormerMemberSummary, MemberProfile } from "../types/content";

interface MemberRow {
  slug: string;
  stage_name: string;
  stage_name_th: string | null;
  full_name: string;
  full_name_th: string | null;
  korean_name: string | null;
  birth_date: string | null;
  positions: string[] | null;
  height_cm: number | null;
  weight_kg: number | null;
  blood_type: string | null;
  mbti: string | null;
  emoji: string | null;
  instagram_url: string | null;
  biography_th: string | null;
  image_url: string | null;
  image_alt: string | null;
  status: "current" | "former";
}

const memberColumns =
  "slug, stage_name, stage_name_th, full_name, full_name_th, korean_name, birth_date, positions, height_cm, weight_kg, blood_type, mbti, emoji, instagram_url, biography_th, image_url, image_alt, status";

const unknownValue = "TBD";

function withThaiName(name: string, thaiName: string | null) {
  return thaiName ? `${name} (${thaiName})` : name;
}

function toMemberProfile(row: MemberRow): MemberProfile {
  return {
    slug: row.slug,
    stageName: withThaiName(row.stage_name, row.stage_name_th),
    fullName: withThaiName(row.full_name, row.full_name_th),
    representativeEmoji: row.emoji ?? "",
    imageSrc: row.image_url ?? "",
    imageAlt: row.image_alt ?? row.stage_name,
    koreanName: row.korean_name ?? unknownValue,
    dateOfBirth: row.birth_date ?? unknownValue,
    position: row.positions?.join(", ") || unknownValue,
    height: row.height_cm === null ? unknownValue : `${row.height_cm} cm`,
    weight: row.weight_kg === null ? unknownValue : `${row.weight_kg} kg`,
    bloodType: row.blood_type ?? unknownValue,
    mbtiType: row.mbti ?? unknownValue,
    instagramUrl: row.instagram_url ?? "",
    biography: row.biography_th ?? "",
  };
}

function toFormerMember(row: MemberRow): FormerMemberSummary {
  return {
    slug: row.slug,
    stageName: row.stage_name,
    fullName: row.full_name,
    representativeEmoji: row.emoji ?? "",
    imageSrc: row.image_url ?? "",
    imageAlt: row.image_alt ?? row.stage_name,
    imagePosition: memberImagePositions[row.slug],
    biographyTh: row.biography_th ?? "",
  };
}

export async function getCurrentMembers(
  signal: AbortSignal,
): Promise<MemberProfile[]> {
  const rows = unwrap(
    await getSupabase()
      .from("members")
      .select(memberColumns)
      .eq("status", "current")
      .order("sort_order")
      .abortSignal(withTimeout(signal))
      .overrideTypes<MemberRow[], { merge: false }>(),
  );
  return rows.map(toMemberProfile);
}

export async function getMembersByStatus(signal: AbortSignal) {
  const rows = unwrap(
    await getSupabase()
      .from("members")
      .select(memberColumns)
      .order("sort_order")
      .abortSignal(withTimeout(signal))
      .overrideTypes<MemberRow[], { merge: false }>(),
  );
  return {
    current: rows.filter((row) => row.status === "current").map(toMemberProfile),
    former: rows.filter((row) => row.status === "former").map(toFormerMember),
  };
}
