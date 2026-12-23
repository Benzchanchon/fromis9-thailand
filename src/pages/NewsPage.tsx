import { useState } from "react";
import { NewsCard } from "../components/cards/NewsCard";
import { EditorialPageHeader } from "../components/editorial/EditorialPageHeader";
import { FeaturedEditorialCard } from "../components/editorial/FeaturedEditorialCard";
import { LoadMoreButton } from "../components/editorial/LoadMoreButton";
import { PillFilterBar } from "../components/editorial/PillFilterBar";
import { ContentRail } from "../components/layout/ContentRail";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { RainbowVitaminStrip } from "../components/layout/RainbowVitaminStrip";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Seo } from "../components/seo/Seo";
import {
  loadMoreNewsLabel,
  newsFilters,
  newsPageContent,
} from "../data/newsPresentation";
import { getFeaturedNews, getNewsDetailPath, sortNewsByDateDesc } from "../utils/news";
import { getNews } from "../services/news";
import { useRequest } from "../hooks/useRequest";
import { PageRequestState } from "../components/request/PageRequestState";
import type { NewsItem } from "../types/content";
import styles from "./NewsPage.module.css";

const initialVisibleNewsCount = 6;
const loadMoreNewsBatchSize = 6;

export function NewsPage() {
  const request = useRequest(getNews);
  if (request.status !== "success") {
    return (
      <PageRequestState
        title={newsPageContent.title}
        description={newsPageContent.subtitle}
        activeRoute="news"
        error={request.status === "error"}
        retry={request.retry}
      />
    );
  }
  return <LoadedNewsPage newsItems={request.data} />;
}

function LoadedNewsPage({ newsItems }: { newsItems: readonly NewsItem[] }) {
  const featuredNews = getFeaturedNews(newsItems);
  const [activeFilter, setActiveFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(initialVisibleNewsCount);
  const filteredNews =
    activeFilter === "all"
      ? newsItems
      : newsItems.filter((item) => item.category === activeFilter);
  const sortedNews = sortNewsByDateDesc(filteredNews);
  const visibleNews = sortedNews.slice(0, visibleCount);
  const hasMoreNews = visibleCount < filteredNews.length;

  return (
    <>
      <Seo
        title="News | fromis_9 Thailand"
        description={newsPageContent.subtitle}
        image={featuredNews?.imageSrc}
      />
      <Navbar activeRoute="news" mobileHome />
      <main>
        <section
          className={styles.pageHeader}
          aria-labelledby="news-page-heading"
        >
          <ContentRail className={styles.centeredRail}>
            <EditorialPageHeader
              eyebrow={newsPageContent.eyebrow}
              title={newsPageContent.title}
              subtitle={newsPageContent.subtitle}
              headingId="news-page-heading"
              decorationVariant="news"
            />
          </ContentRail>
        </section>

        <section className={styles.filterSection} aria-label="Filters">
          <ContentRail className={styles.centeredRail}>
            <PillFilterBar
              options={newsFilters}
              ariaLabel="News filters"
              onChange={(filterId) => {
                setActiveFilter(filterId);
                setVisibleCount(initialVisibleNewsCount);
              }}
            />
          </ContentRail>
        </section>

        {featuredNews ? (
          <section className={styles.featuredSection} aria-label="Featured news">
            <ContentRail>
              <FeaturedEditorialCard item={featuredNews} />
            </ContentRail>
          </section>
        ) : null}

        <section
          className={styles.archiveHeading}
          aria-labelledby="latest-news-heading"
        >
          <ContentRail className={styles.centeredRail}>
            <SectionHeading
              eyebrow={newsPageContent.archiveEyebrow}
              title={newsPageContent.archiveTitle}
              align="center"
              showRule
              headingId="latest-news-heading"
            />
          </ContentRail>
        </section>

        <section className={styles.gridSection} aria-label="Latest news archive">
          <ContentRail>
            <div className={styles.newsGrid}>
              {visibleNews.length === 0 ? (
                <p role="status">ยังไม่มีข่าวในหมวดหมู่นี้</p>
              ) : null}
              {visibleNews.map((item) => (
                <NewsCard
                  item={item}
                  href={getNewsDetailPath(item.slug)}
                  key={item.slug}
                />
              ))}
            </div>
          </ContentRail>
        </section>

        {hasMoreNews ? (
          <section className={styles.loadMoreSection} aria-label="More news">
            <LoadMoreButton
              label={loadMoreNewsLabel}
              onClick={() => {
                setVisibleCount((currentCount) =>
                  Math.min(
                    currentCount + loadMoreNewsBatchSize,
                    filteredNews.length,
                  ),
                );
              }}
            />
          </section>
        ) : null}
      </main>
      <RainbowVitaminStrip mobileHome />
      <Footer mobileHome />
    </>
  );
}
