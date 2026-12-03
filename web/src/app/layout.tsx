import type { Metadata, Viewport } from "next";
import "@fontsource/playfair-display/latin-400.css";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/playfair-display/latin-400-italic.css";
import "@fontsource/playfair-display/vietnamese-400.css";
import "@fontsource/playfair-display/vietnamese-500.css";
import "@fontsource/playfair-display/vietnamese-600.css";
import "@fontsource/playfair-display/vietnamese-400-italic.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/vietnamese-400.css";
import "@fontsource/cormorant-garamond/vietnamese-500.css";
import "@fontsource/cormorant-garamond/vietnamese-400-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/vietnamese-400.css";
import "@fontsource/inter/vietnamese-500.css";
import "@fontsource/inter/vietnamese-600.css";
import "@fontsource/inter/vietnamese-700.css";
import { getPublicContent } from "@/lib/content";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Thiệp mời tốt nghiệp · Nguyễn Trọng Tín",
    template: "%s · The Golden Chapter",
  },
  description:
    "Trân trọng mời bạn đến dự lễ tốt nghiệp của Nguyễn Trọng Tín — 08:00, 20/12/2026 tại Trung tâm hội nghị, Quy Nhơn, Bình Định.",
  applicationName: "The Golden Chapter",
  authors: [{ name: "Nguyễn Trọng Tín" }],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteUrl,
    siteName: "The Golden Chapter",
    title: "Thiệp mời tốt nghiệp · Nguyễn Trọng Tín",
    description:
      "08:00 · 20/12/2026 · Trung tâm hội nghị, Quy Nhơn, Bình Định. Một chương mới bắt đầu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Thiệp mời tốt nghiệp · Nguyễn Trọng Tín",
    description: "08:00 · 20/12/2026 · Quy Nhơn, Bình Định.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ea",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // JSON-LD dùng dữ liệu sự kiện đã publish để bot chia sẻ đọc đúng.
  const content = await getPublicContent();
  const event = content.event;

  return (
    <html lang="vi">
      <body>
        <script
          type="application/ld+json"
          // JSON-LD tĩnh từ dữ liệu đã kiểm soát, không chứa input người dùng.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Event",
              name: `Lễ tốt nghiệp của ${event.graduateName}`,
              startDate: event.startsAt,
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
              location: {
                "@type": "Place",
                name: event.venueLabel,
                address: event.venueAddress ?? "Quy Nhơn, Bình Định",
              },
              organizer: {
                "@type": "Person",
                name: event.graduateName,
              },
              description:
                "Trân trọng mời bạn đến dự lễ tốt nghiệp. Vui lòng xác nhận tham dự trên thiệp.",
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
