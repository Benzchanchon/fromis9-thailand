import { EditorialPageHeader } from "../components/editorial/EditorialPageHeader";
import { PageHeaderDecoration } from "../components/editorial/PageHeaderDecoration";
import { HistoryTimeline } from "../components/history/HistoryTimeline";
import { ContentRail } from "../components/layout/ContentRail";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { RainbowVitaminStrip } from "../components/layout/RainbowVitaminStrip";
import { Seo } from "../components/seo/Seo";
import { PageRequestState } from "../components/request/PageRequestState";
import { historyPageContent } from "../data/historyPresentation";
import { useRequest } from "../hooks/useRequest";
import { getHistoryEntries } from "../services/history";
import styles from "./HistoryPage.module.css";

export function HistoryPage() {
  const request = useRequest(getHistoryEntries);
  if (request.status !== "success") {
    return (
      <PageRequestState
        title={historyPageContent.title}
        description={historyPageContent.introduction}
        activeRoute="history"
        error={request.status === "error"}
        retry={request.retry}
      />
    );
  }

  const historyEntries = request.data;
  const currentEntry = historyEntries.at(-1);
  return (
    <>
      <Seo title="History | fromis_9 Thailand" description={historyPageContent.introduction} image={currentEntry?.image.src} />
      <Navbar activeRoute="history" mobileHome />
      <main className={styles.historyPage} lang="th">
        <section className={styles.pageHeader} aria-labelledby="history-page-heading">
          <ContentRail>
            <EditorialPageHeader
              eyebrow={historyPageContent.eyebrow}
              title={historyPageContent.title}
              subtitle={historyPageContent.introduction}
              headingId="history-page-heading"
              decorationVariant="history"
            />
          </ContentRail>
        </section>
        <section className={styles.timelineSection} aria-labelledby="history-timeline-heading">
          <ContentRail>
            <div className={styles.timelineHeading}>
              <h2 id="history-timeline-heading" className="glow-display">{historyPageContent.timelineTitle}</h2>
              <span className={styles.headingRule} aria-hidden="true" />
              <PageHeaderDecoration variant="history" />
            </div>
            <HistoryTimeline entries={historyEntries} />
          </ContentRail>
        </section>
      </main>
      <RainbowVitaminStrip mobileHome />
      <Footer mobileHome />
    </>
  );
}
