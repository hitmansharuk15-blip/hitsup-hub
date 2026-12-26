import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BookmarksProvider } from "@/components/providers/bookmarks-provider";
import { LiveUpdatesListener } from "@/components/providers/live-updates-listener";

export const instant = false;

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BookmarksProvider>
      <LiveUpdatesListener />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </BookmarksProvider>
  );
}