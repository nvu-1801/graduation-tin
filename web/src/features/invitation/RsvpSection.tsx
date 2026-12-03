import RsvpForm from "@/components/RsvpForm";
import WishForm from "@/components/WishForm";
import type { EventContent, WishItem } from "@/content/types";
import Guestbook from "./Guestbook";

export default function RsvpSection({
  event,
  wishes,
}: {
  event: EventContent;
  wishes: WishItem[];
}) {
  return (
    <section id="rsvp" className="section">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">RSVP &amp; Wishes · Lời chúc</p>
          <h2 className="section-title">Bạn sẽ cùng mình chứ?</h2>
          <p className="section-lede">
            Sự hiện diện của bạn sẽ làm ngày đặc biệt này ý nghĩa hơn. Phản hồi tham
            dự được giữ riêng tư; lời chúc công khai sẽ chờ duyệt.
          </p>
        </div>

        <div className="rsvp-grid" data-reveal>
          <RsvpForm
            maxCompanions={event.maxCompanions}
            rsvpOpen={event.rsvpOpen}
          />
          <WishForm />
        </div>

        <Guestbook wishes={wishes} />
      </div>
    </section>
  );
}
