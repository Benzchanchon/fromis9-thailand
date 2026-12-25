import type { ReleaseSummary } from "../types/content";
import heroImage720Avif from "../assets/images/Homepage/home-hero-720.avif";
import heroImage720Webp from "../assets/images/Homepage/home-hero-720.webp";
import heroImageAvif from "../assets/images/Homepage/home-hero.avif";
import heroImage from "../assets/images/Homepage/home-hero.jpg";
import heroImageWebp from "../assets/images/Homepage/home-hero.webp";
import vitaminMeArtwork from "../assets/images/Homepage/vitamin-me.jpg";

export const homeHero = {
  eyebrow: "FROMIS_9 THAILAND · แฟนไซต์ไทย",
  title: "fromis_9 Thailand",
  description:
    "บ้านของแฟนไทย ข่าวแปลไทยทุกวัน รู้จักสมาชิกทั้ง 5 คน และตามทุกเวทีในที่เดียว",
  buttonText: "อ่านข่าวล่าสุด",
  buttonLink: "#latest-news",
  secondaryButtonText: "ฟังเพลงล่าสุด",
  secondaryButtonLink: "#latest-release",
  imageSrc: heroImage,
  imageAvifSrcSet: `${heroImage720Avif} 720w, ${heroImageAvif} 1018w`,
  imageWebpSrcSet: `${heroImage720Webp} 720w, ${heroImageWebp} 1018w`,
  imageWidth: 1018,
  imageHeight: 690,
  imageAlt: "fromis_9 group photo",
} as const;

export const homeSections = {
  newsTitle: "ข่าวล่าสุด",
  newsLinkText: "ดูข่าวทั้งหมด",
  membersTitle: "สมาชิก",
  membersLinkText: "ดูโปรไฟล์ทั้งหมด",
  membersDescription: null,
  releaseTitle: "LATEST RELEASE",
} as const;

export const homeMemberOrder = [
  "nagyung",
  "hayoung",
  "jiwon",
  "chaeyoung",
  "jiheon",
] as const;

export const latestRelease: ReleaseSummary = {
  releaseType: "Album",
  title: "Vitamin ME",
  releaseDate: "2026-07-21",
  description:
    "fromis_9 makes their highly anticipated summer return with 'Vitamin Me'! The title track is an energetic, high-tempo pop anthem blending tropical summer synths with the group's signature radiant vocals. Let their cool breeze blow away the summer heat.",
  artworkSrc: vitaminMeArtwork,
  artworkAlt: "Vitamin ME album artwork",
  spotifyUrl: "https://open.spotify.com/track/7s2ACt7fLNltzHPAmMe5LS",
  youtubeUrl: "https://www.youtube.com/watch?v=sLk8zWUuYTA",
  spotifyButtonText: "Listen on Spotify",
  youtubeButtonText: "Watch on YouTube",
};
