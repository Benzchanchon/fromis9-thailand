import { Link } from "react-router-dom";
import { MemberCard } from "../components/cards/MemberCard";
import { PageHeaderDecoration } from "../components/editorial/PageHeaderDecoration";
import { ContentRail } from "../components/layout/ContentRail";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { RainbowVitaminStrip } from "../components/layout/RainbowVitaminStrip";
import { LatestReleasePanel } from "../components/release/LatestReleasePanel";
import { RequestMessage } from "../components/request/RequestMessage";
import { Seo } from "../components/seo/Seo";
import { PillButton } from "../components/ui/PillButton";
import { homeHero, homeSections } from "../data/home";
import { newsCategoryLabels } from "../data/newsPresentation";
import { useRequest } from "../hooks/useRequest";
import { getCurrentMembers } from "../services/members";
import { getNews } from "../services/news";
import { getLatestRelease } from "../services/releases";
import type { NewsItem } from "../types/content";
import { formatThaiDate, getNewsDetailPath } from "../utils/news";
import styles from "./HomePage.module.css";

/** One big story plus three in a list, like the Glow ME design. */
const getLatestNews = (signal: AbortSignal) => getNews(signal, 4);

function NewsMeta({ item }: { item: NewsItem }) {
  return (
    <span className={styles.newsMeta}>
      {newsCategoryLabels[item.category] ?? item.category} ·{" "}
      <time dateTime={item.date}>{formatThaiDate(item.date)}</time>
    </span>
  );
}

function NewsImage({ item, className }: { item: NewsItem; className: string }) {
  if (!item.image) {
    return <span className={`${className} ${styles.newsImageEmpty}`} aria-hidden="true" />;
  }
  return (
    <img
      className={className}
      src={item.image}
      alt={item.imageAlt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}

function LatestNews({ items }: { items: readonly NewsItem[] }) {
  const [featured, ...rest] = items;
  if (!featured) {
    return <p role="status">ยังไม่มีข่าว</p>;
  }

  return (
    <div className={styles.newsLayout}>
      <Link className={styles.newsFeatured} to={getNewsDetailPath(featured.slug)}>
        <NewsImage item={featured} className={styles.newsFeaturedImage} />
        <span className={styles.newsFeaturedBody}>
          <NewsMeta item={featured} />
          <span className={styles.newsFeaturedTitle}>{featured.title}</span>
          {featured.summary ? (
            <span className={styles.newsFeaturedSummary}>{featured.summary}</span>
          ) : null}
          <span className={styles.readMore}>อ่านต่อ</span>
        </span>
      </Link>
      <ul className={styles.newsList}>
        {rest.map((item) => (
          <li key={item.slug}>
            <Link className={styles.newsRow} to={getNewsDetailPath(item.slug)}>
              <NewsImage item={item} className={styles.newsThumb} />
              <span className={styles.newsRowBody}>
                <NewsMeta item={item} />
                <span className={styles.newsRowTitle}>{item.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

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
              sizes="(max-width: 760px) 100vw, 58vw"
            />
            <source
              type="image/webp"
              srcSet={homeHero.imageWebpSrcSet}
              sizes="(max-width: 760px) 100vw, 58vw"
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
          <ContentRail className={styles.heroContent}>
            <span className={styles.heroEyebrowFrame}>
              <span className={styles.heroEyebrow}>{homeHero.eyebrow}</span>
            </span>
            <h1 id="hero-title" className="glow-display">
              fromis_9
              <br />
              Thailand
            </h1>
            <p>{homeHero.description}</p>
            <div className={styles.heroActions}>
              <PillButton href={homeHero.buttonLink}>
                {homeHero.buttonText}
              </PillButton>
              <PillButton
                href={homeHero.secondaryButtonLink}
                variant="heroSecondary"
              >
                {homeHero.secondaryButtonText}
              </PillButton>
            </div>
          </ContentRail>
          <PageHeaderDecoration className={styles.heroDots} />
        </section>

        <section
          className={styles.section}
          id="latest-news"
          aria-labelledby="news-heading"
        >
          <ContentRail>
            <div className={styles.sectionHead}>
              <h2 id="news-heading" className="glow-display">
                {homeSections.newsTitle}
              </h2>
              <Link className={styles.sectionLink} to="/news">
                {homeSections.newsLinkText}
              </Link>
            </div>
            {news.status === "success" ? (
              <LatestNews items={news.data} />
            ) : (
              <RequestMessage
                error={news.status === "error"}
                retry={news.retry}
              />
            )}
          </ContentRail>
        </section>

        <section
          className={styles.section}
          id="latest-release"
          aria-labelledby="release-heading"
        >
          <ContentRail>
            <h2 id="release-heading" className={styles.releaseLabel}>
              {homeSections.releaseTitle}
            </h2>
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

        <section
          className={`${styles.section} ${styles.membersSection}`}
          id="members"
          aria-labelledby="members-heading"
        >
          <ContentRail>
            <div className={styles.sectionHead}>
              <h2 id="members-heading" className="glow-display">
                {homeSections.membersTitle}
              </h2>
              <Link className={styles.sectionLink} to="/members">
                {homeSections.membersLinkText}
              </Link>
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
      </main>
      <RainbowVitaminStrip mobileHome />
      <Footer mobileHome />
    </>
  );
}
