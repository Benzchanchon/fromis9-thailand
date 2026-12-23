import { ContentRail } from "../layout/ContentRail";
import { Footer } from "../layout/Footer";
import { Navbar, type ActiveRoute } from "../layout/Navbar";
import { RainbowVitaminStrip } from "../layout/RainbowVitaminStrip";
import { Seo } from "../seo/Seo";
import { RequestMessage } from "./RequestMessage";
import styles from "./RequestMessage.module.css";

interface PageRequestStateProps {
  title: string;
  description: string;
  activeRoute: ActiveRoute;
  error: boolean;
  retry: () => void;
}

/** Full page shown while a route's data is loading or has failed to load. */
export function PageRequestState({
  title,
  description,
  activeRoute,
  error,
  retry,
}: PageRequestStateProps) {
  return (
    <>
      <Seo title={`${title} | fromis_9 Thailand`} description={description} />
      <Navbar activeRoute={activeRoute} mobileHome />
      <main>
        <ContentRail className={styles.page}>
          <h1>{title}</h1>
          <RequestMessage error={error} retry={retry} />
        </ContentRail>
      </main>
      <RainbowVitaminStrip mobileHome />
      <Footer mobileHome />
    </>
  );
}
