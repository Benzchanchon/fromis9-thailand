import { useCallback } from "react";
import { Navigate, useParams } from "react-router-dom";
import { PerformanceCard } from "../components/cards/PerformanceCard";
import { ContentRail } from "../components/layout/ContentRail";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { RainbowVitaminStrip } from "../components/layout/RainbowVitaminStrip";
import { MemberNavigation } from "../components/profile/MemberNavigation";
import { ProfileInfoGrid } from "../components/profile/ProfileInfoGrid";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Seo } from "../components/seo/Seo";
import { PageRequestState } from "../components/request/PageRequestState";
import { membersPageDescription } from "../data/membersPresentation";
import { useRequest } from "../hooks/useRequest";
import { getCurrentMembers } from "../services/members";
import { getFeaturedPerformancesByMember } from "../services/performances";
import { getMemberProfileFacts } from "../utils/members";
import styles from "./MemberProfilePage.module.css";

export function MemberProfilePage() {
  const { slug } = useParams();
  return slug ? (
    <RequestedMemberProfile key={slug} slug={slug} />
  ) : (
    <Navigate to="/members" replace />
  );
}

function RequestedMemberProfile({ slug }: { slug: string }) {
  const load = useCallback(
    (signal: AbortSignal) =>
      Promise.all([
        getCurrentMembers(signal),
        // members.id and members.slug hold the same value.
        getFeaturedPerformancesByMember(slug, signal),
      ]),
    [slug],
  );
  const request = useRequest(load);

  if (request.status !== "success") {
    return (
      <PageRequestState
        title="Member Profile"
        description={membersPageDescription}
        activeRoute="members"
        error={request.status === "error"}
        retry={request.retry}
      />
    );
  }

  const [members, featuredPerformances] = request.data;
  const member = members.find((item) => item.slug === slug);
  if (!member) return <Navigate to="/members" replace />;

  const index = members.indexOf(member);
  const previous = members[(index - 1 + members.length) % members.length];
  const next = members[(index + 1) % members.length];
  const profileFacts = getMemberProfileFacts(member);

  return <>
    <Seo
      title={`${member.stageName} | fromis_9 Thailand`}
      description={member.biography}
      type="profile"
      image={member.imageSrc}
    />
    <Navbar activeRoute="members" mobileHome />
    <main>
      <section className={styles.hero} aria-labelledby="member-title">
        <ContentRail className={styles.heroGrid}>
          <div className={styles.portraitWrap}>
            <img
              className={styles.portrait}
              src={member.imageSrc}
              alt={member.imageAlt}
              fetchPriority="high"
              decoding="async"
            />
            <span
              className={styles.fruit}
              aria-label={`${member.stageName} representative emoji`}
            >
              {member.representativeEmoji}
            </span>
          </div>
          <div className={styles.bio}>
            <span className={styles.eyebrow}>MEMBER PROFILE</span>
            <h1 id="member-title">{member.stageName}</h1>
            <p>{member.biography}</p>
            <div className={styles.stat}>
              <span>POSITION</span>
              <strong>{member.position}</strong>
            </div>
          </div>
        </ContentRail>
      </section>
      <section className={styles.profile} aria-labelledby="profile-heading">
        <ContentRail>
          <SectionHeading title="Profile" align="center" headingId="profile-heading" />
          <div className={styles.profileGrid}>
            <ProfileInfoGrid facts={profileFacts} />
          </div>
        </ContentRail>
      </section>
      <section className={styles.performances} aria-labelledby="performance-heading">
        <ContentRail>
          <SectionHeading title="Featured Performances" align="left" showRule headingId="performance-heading" />
          <div className={styles.performanceGrid}>{featuredPerformances.map((item) => <PerformanceCard item={item} key={item.id} />)}</div>
        </ContentRail>
      </section>
      <ContentRail><MemberNavigation previous={previous} next={next} /></ContentRail>
    </main>
    <RainbowVitaminStrip mobileHome /><Footer mobileHome />
  </>;
}
