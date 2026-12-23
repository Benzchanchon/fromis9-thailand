import type { MemberProfile, ProfileFact } from "../types/content";

function getInstagramFact(instagramUrl: string): ProfileFact {
  if (!instagramUrl) return { label: "Instagram", value: "TBD" };
  const path = new URL(instagramUrl).pathname.replace(/^\/+|\/+$/g, "");
  return {
    label: "Instagram",
    value: path ? `@${path}` : instagramUrl,
    href: instagramUrl,
  };
}

export function getMemberProfileFacts(member: MemberProfile): ProfileFact[] {
  return [
    { label: "Stage Name", value: member.stageName },
    { label: "Korean Name", value: member.koreanName },
    { label: "Position", value: member.position },
    { label: "MBTI Type", value: member.mbtiType },
    { label: "Height", value: member.height },
    getInstagramFact(member.instagramUrl),
    { label: "Full Name", value: member.fullName },
    { label: "Date of Birth", value: member.dateOfBirth },
    { label: "Blood Type", value: member.bloodType },
    { label: "Representative Emoji", value: member.representativeEmoji },
    { label: "Weight", value: member.weight },
  ];
}
