import { MemberCard } from "../components/cards/MemberCard";
import { NewsCard } from "../components/cards/NewsCard";
import { ContentRail } from "../components/layout/ContentRail";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { RainbowVitaminStrip } from "../components/layout/RainbowVitaminStrip";
import { LatestReleasePanel } from "../components/release/LatestReleasePanel";
import { Seo } from "../components/seo/Seo";
import { PillButton } from "../components/ui/PillButton";
import { SectionHeading } from "../components/ui/SectionHeading";
import {
  homeHero,
  homeSections,
} from "../data/home";
import { RequestMessage } from "../components/request/RequestMessage";
import { useRequest } from "../hooks/useRequest";
import { getCurrentMembers } from "../services/members";
import { getNews } from "../services/news";
import { getLatestRelease } from "../services/releases";
import { getNewsDetailPath } from "../utils/news";
import styles from "./HomePage.module.css";

const getLatestNews = (signal: AbortSignal) => getNews(signal, 3);

export function HomePage() {
  const news = useRequest(getLatestNews);
  const members = useRequest(getCurrentMembers);
  const release = useRequest(getLatestRelease);

  return (
    <>
      <Seo
        title="fromis_9 Thailand | แฟนไซต์และข้อมูล fromis_9"
        description={homeHero.description}
        image={homeHero.imageSrc}
      />
      <Navbar mobileHome />
      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <picture className={styles.heroPicture}>
            <source
              type="image/avif"
              srcSet={homeHero.imageAvifSrcSet}
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet={homeHero.imageWebpSrcSet}
              sizes="100vw"
            />
            <img
              className={styles.heroImage}
              src={homeHero.imageSrc}
              alt={homeHero.imageAlt}
              width={homeHero.imageWidth}
              height={homeHero.imageHeight}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className={styles.heroOverlay} aria-hidden="true" />
          <ContentRail className={styles.heroContent}>
            <span className={styles.heroEyebrow}>{homeHero.eyebrow}</span>
            <h1 id="hero-title">{homeHero.title}</h1>
            <p>{homeHero.description}</p>
            <div className={styles.heroActions}>
              <PillButton href={homeHero.buttonLink} showArrow>
                {homeHero.buttonText}
              </PillButton>
              <div className={styles.mobileHeroAction}>
                <PillButton
                  href="#latest-news"
                  variant="heroSecondary"
                >
                  {homeSections.newsTitle}
                </PillButton>
              </div>
            </div>
          </ContentRail>
        </section>

        <section
          className={`${styles.section} ${styles.newsSection}`}
          id="latest-news"
          aria-labelledby="news-heading"
        >
          <ContentRail>
            <div id="news-heading">
              <SectionHeading
                title={homeSections.newsTitle}
                align="left"
                showRule
                className={styles.homeSectionHeading}
              />
            </div>
            {news.status === "success" ? (
              <div className={styles.newsGrid}>
                {news.data.map((item) => (
                  <NewsCard
                    item={item}
                    href={getNewsDetailPath(item.slug)}
                    presentation="home"
                    key={item.slug}
                  />
                ))}
              </div>
            ) : (
              <RequestMessage
                error={news.status === "error"}
                retry={news.retry}
              />
            )}
          </ContentRail>
        </section>

        <section
          className={`${styles.section} ${styles.membersSection}`}
          id="members"
          aria-labelledby="members-heading"
        >
          <ContentRail>
            <div id="members-heading">
              <SectionHeading
                title={homeSections.membersTitle}
                subtitle={homeSections.membersDescription ?? undefined}
                align="left"
                showRule
                className={styles.homeSectionHeading}
              />
            </div>
            {members.status === "success" ? (
              <div className={styles.membersGrid}>
                {members.data.map((member) => (
                  <MemberCard
                    member={member}
                    mobileSecondaryText={member.koreanName}
                    key={member.slug}
                  />
                ))}
              </div>
            ) : (
              <RequestMessage
                error={members.status === "error"}
                retry={members.retry}
              />
            )}
          </ContentRail>
        </section>

        <section
          className={`${styles.section} ${styles.releaseSection}`}
          data-asset-status="release-gradient-stops-pending"
          aria-labelledby="release-heading"
        >
          <ContentRail>
            <div id="release-heading">
              <SectionHeading
                title={homeSections.releaseTitle}
                align="left"
                showRule
                className={styles.homeSectionHeading}
              />
            </div>
            {release.status !== "success" ? (
              <RequestMessage
                error={release.status === "error"}
                retry={release.retry}
              />
            ) : release.data ? (
              <LatestReleasePanel release={release.data} />
            ) : null}
          </ContentRail>
        </section>
      </main>
      <RainbowVitaminStrip mobileHome />
      <Footer mobileHome />
    </>
  );
}
