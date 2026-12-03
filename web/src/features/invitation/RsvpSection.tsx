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
          <p className="eyebrow">RSVP &amp; lời chúc</p>
          <h2 className="section-title">Cho Tín biết bạn có thể đến không</h2>
          <p className="section-lede">
            Phản hồi tham dự được giữ riêng tư. Lời chúc công khai sẽ chờ duyệt trước
            khi xuất hiện trong sổ lưu bút.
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
