export type Attendance = "attending" | "declined";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type ContentSource = "supabase" | "defaults";

export interface EventContent {
  id: string | null;
  graduateName: string;
  university: string | null;
  major: string | null;
  introduction: string | null;
  quote: string | null;
  portraitUrl: string | null;
  startsAt: string;
  timezone: string;
  venueLabel: string;
  venueAddress: string | null;
  mapsUrl: string | null;
  rsvpOpen: boolean;
  maxCompanions: number;
  musicUrl: string | null;
  updatedAt: string | null;
}

export interface JourneyItem {
  id: string;
  yearLabel: string;
  title: string;
  description: string;
  imageUrl: string | null;
}

export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  caption: string | null;
  width: number;
  height: number;
}

export interface WishItem {
  id: string;
  displayName: string;
  body: string;
  createdAt: string;
}

export interface PublicContent {
  event: EventContent;
  journey: JourneyItem[];
  gallery: GalleryItem[];
  wishes: WishItem[];
  source: ContentSource;
  setupError: string | null;
}
