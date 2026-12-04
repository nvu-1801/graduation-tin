import FloatingDock from "@/components/FloatingDock";
import IntroEnvelope from "@/components/IntroEnvelope";
import RevealManager from "@/components/RevealManager";
import SiteHeader from "@/components/SiteHeader";
import type { PublicContent } from "@/content/types";
import { formatEventDate, formatEventTime } from "@/lib/event";
import About from "./About";
import EventSection from "./EventSection";
import Gallery from "./Gallery";
import Hero from "./Hero";
import Journey from "./Journey";
import RsvpSection from "./RsvpSection";
import SiteFooter from "./SiteFooter";
import StartSection from "./StartSection";
import Thanks from "./Thanks";

export default function InvitationPage({
  content,
  siteUrl,
}: {
  content: PublicContent;
  siteUrl: string;
}) {
  const { event, journey, gallery, wishes } = content;
  const heroImage = gallery[0]?.url ?? event.portraitUrl ?? null;
  const dateLabel = `${formatEventDate(event.startsAt, event.timezone)} · ${formatEventTime(
    event.startsAt,
    event.timezone,
  )}`;

  return (
    <>
      <a className="skip-link" href="#main">
        Bỏ qua điều hướng
      </a>

      <IntroEnvelope graduateName={event.graduateName} dateLabel={dateLabel} />
      <SiteHeader />

      {content.source === "defaults" && process.env.NODE_ENV !== "production" ? (
        <div
          role="status"
          style={{
            position: "fixed",
            left: 12,
            bottom: 12,
            zIndex: 90,
            maxWidth: 360,
            padding: "10px 14px",
            borderRadius: 8,
            background: "rgba(38,61,86,0.92)",
            color: "#fff",
            fontSize: 12,
            lineHeight: 1.45,
          }}
        >
          Đang dùng nội dung mặc định. {content.setupError}
        </div>
      ) : null}

      <main id="main" tabIndex={-1}>
        <Hero event={event} heroImage={heroImage} />
        <About event={event} />
        <EventSection event={event} siteUrl={siteUrl} />
        <Journey items={journey} />
        <Gallery items={gallery} />
        <StartSection event={event} />
        <RsvpSection event={event} wishes={wishes} />
        <Thanks />
      </main>

      <SiteFooter />
      <FloatingDock
        url={siteUrl}
        title={`Thiệp mời tốt nghiệp của ${event.graduateName}`}
        musicUrl={event.musicUrl}
      />
      <RevealManager />
    </>
  );
}
