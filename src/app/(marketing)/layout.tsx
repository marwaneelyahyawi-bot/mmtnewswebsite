import type { ReactNode } from "react";
import { MarketingHeader } from "@/components/shell/MarketingChrome";
import { MarketingFooter } from "@/components/shell/MarketingFooter";
import { PageTransition } from "@/components/shell/PageTransition";
import { getViewer } from "@/lib/viewer";

export default async function MarketingLayout({ children }: { children: ReactNode }) {
  const v = await getViewer();
  return (
    <>
      <MarketingHeader loggedIn={!!v.user} />
      <main id="main"><PageTransition>{children}</PageTransition></main>
      <MarketingFooter />
    </>
  );
}
