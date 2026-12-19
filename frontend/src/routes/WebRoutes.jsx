import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import Loader from "../components/Loader";
import NewsLayout from "../layouts/NewsLayout";
import NotFound from "../components/NotFound";

const MIN_INITIAL_ROUTE_LOAD_MS = 1350;
let initialRouteLoadStarted = false;

function loadRoute(importer) {
  const routePromise = importer();

  if (initialRouteLoadStarted) {
    return routePromise;
  }

  initialRouteLoadStarted = true;

  return Promise.all([
    routePromise,
    new Promise((resolve) => setTimeout(resolve, MIN_INITIAL_ROUTE_LOAD_MS)),
  ]).then(([route]) => route);
}

const HomePage = lazy(() => loadRoute(() => import("../pages/HomePage")));
const NewsListing = lazy(() => loadRoute(() => import("../pages/NewsListing")));
const NewsDetails = lazy(() => loadRoute(() => import("../pages/NewsDetails")));
const About = lazy(() => loadRoute(() => import("../pages/About")));
const Contact = lazy(() => loadRoute(() => import("../pages/Contact")));

// WEB ROUTES

function WebRoutes() {
  return (
    <Suspense
      fallback={
        <Loader
          fullScreen
          text="Loading..."
          size="lg"
        />
      }
    >
      <Routes>
        <Route element={<NewsLayout />}>
          <Route path="/" element={<HomePage />} />

          {/* NEWS PAGE / FILTERED NEWS */}
          <Route
            path="/news"
            element={<NewsListing />}
          />

          <Route
            path="/news/category/:category"
            element={<NewsListing />}
          />

          <Route
            path="/news/:id"
            element={<NewsDetails />}
          />

          {/* Footer Only Pages */}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default WebRoutes;
