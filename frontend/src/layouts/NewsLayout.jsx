import { Outlet } from "react-router-dom";

import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import LeftSidebar from "../components/Leftsidebar";
import ScrollToTop from "../components/ScrollToTop";

// NEWS LAYOUT (site shell)

function NewsLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink-900">
      <ScrollToTop />

      <SiteHeader />

      <main className="flex flex-1 flex-col">
        <div className="flex-1 lg:flex">
          <aside className="hidden w-56 shrink-0 border-r border-line bg-surface lg:block xl:w-64">
            <div className="sticky top-[var(--sticky-header-h)] max-h-[calc(100vh-var(--sticky-header-h))] overflow-y-auto no-scrollbar">
              <LeftSidebar />
            </div>
          </aside>

          <div className="min-w-0 flex-1 pb-8 sm:pb-10">
            <Outlet />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default NewsLayout;
