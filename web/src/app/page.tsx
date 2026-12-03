import InvitationPage from "@/features/invitation/InvitationPage";
import { getPublicContent } from "@/lib/content";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 60;

export default async function Page() {
  const content = await getPublicContent();
  const siteUrl = getSiteUrl();
  return <InvitationPage content={content} siteUrl={siteUrl} />;
}
