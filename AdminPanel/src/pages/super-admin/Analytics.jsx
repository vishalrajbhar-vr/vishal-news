import React, { useCallback, useEffect, useState } from "react";

import {
  BarChart3,
  Newspaper,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Activity,
  CalendarDays,
  FileEdit,
} from "lucide-react";
import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";
import { fetchNewsList } from "../../services/newsService";
import {
  fetchDashboardStats,
} from "../../services/superAdminApi";

function Analytics() {
  const { t, tEnglish } = useLanguage();

  const [activePeriod, setActivePeriod] = useState("Monthly");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [statsData, setStatsData] = useState({
    totalNews: 0,

    pendingNews: 0,
    approvedNews: 0,
    rejectedNews: 0,
    publishedNews: 0,
    draftNews: 0,

    todayNews: 0,
    weekNews: 0,

    monthlyNews: [],
  });

  // BUILD ANALYTICS PAYLOAD FROM NEWS

  const buildAnalyticsPayload = (newsList) => {
    const news = Array.isArray(newsList)
      ? newsList
      : [];

    const publishedNews = news.filter(
      (item) => item.status === "PUBLISHED"
    ).length;

    const pendingNews = news.filter(
      (item) => item.status === "PENDING"
    ).length;

    const draftNews = news.filter(
      (item) => item.status === "DRAFT"
    ).length;

    // MONTHLY COUNTS

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyNews = months.map((month) => {
      const value = news.filter((item) => {
        const created = new Date(item?.createdAt);

        return (
          !Number.isNaN(created.getTime()) &&
          created.toLocaleString("en-US", {
            month: "short",
          }) === month
        );
      }).length;

      return { month, value };
    });

    return {
      totalNews: news.length,
      publishedNews,
      draftNews,
      pendingNews,
      approvedNews: publishedNews,
      rejectedNews: 0,
      monthlyNews,
    };
  };

  // GET ANALYTICS DATA

  const getAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);

      const [newsResult, dashboardStats] =
        await Promise.all([
          fetchNewsList(),
          fetchDashboardStats().catch(() => null),
        ]);

      if (newsResult.success) {
        const payload = buildAnalyticsPayload(newsResult.news);

        setStatsData((prev) => ({
          ...prev,
          ...payload,
          todayNews: dashboardStats?.todayNews ?? 0,
          weekNews: dashboardStats?.weekNews ?? 0,
        }));
      }
    } catch (error) {
      console.error("Analytics API Error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getAnalyticsData();
  }, [getAnalyticsData]);

  // REFRESH

  const handleRefresh = async () => {
    setRefreshing(true);
    await getAnalyticsData();
    setRefreshing(false);
  };

  // MAIN STATS

  const stats = [
    {
      title: tEnglish("Total News"),
      value: statsData.totalNews || 0,
      icon: Newspaper,
      color: "red",
    },
    {
      title: tEnglish("Published News"),
      value: statsData.publishedNews || 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: tEnglish("Draft News"),
      value: statsData.draftNews || 0,
      icon: FileEdit,
      color: "red",
    },
    {
      title: tEnglish("Pending News"),
      value: statsData.pendingNews || 0,
      icon: Clock,
      color: "green",
    },
  ];

  // NEWS STATUS

  const totalNews = statsData.totalNews || 0;

  const calculatePercentage = (value) => {
    if (!totalNews) return 0;

    return Math.round((value / totalNews) * 100);
  };

  const newsStatus = [
    {
      title: tEnglish("Published"),
      value: statsData.publishedNews || 0,
      percentage: calculatePercentage(
        statsData.publishedNews || 0
      ),
      icon: CheckCircle2,
      style: "green",
    },
    {
      title: tEnglish("Drafts"),
      value: statsData.draftNews || 0,
      percentage: calculatePercentage(
        statsData.draftNews || 0
      ),
      icon: FileEdit,
      style: "red",
    },
    {
      title: tEnglish("Pending"),
      value: statsData.pendingNews || 0,
      percentage: calculatePercentage(
        statsData.pendingNews || 0
      ),
      icon: Clock,
      style: "gray",
    },
  ];

  // CHART DATA

  const defaultMonthlyData = [
    { month: t("Jan"), value: 0 },
    { month: t("Feb"), value: 0 },
    { month: t("Mar"), value: 0 },
    { month: t("Apr"), value: 0 },
    { month: t("May"), value: 0 },
    { month: t("Jun"), value: 0 },
    { month: t("Jul"), value: 0 },
    { month: t("Aug"), value: 0 },
    { month: t("Sep"), value: 0 },
    { month: t("Oct"), value: 0 },
    { month: t("Nov"), value: 0 },
    { month: t("Dec"), value: 0 },
  ];

  const monthlyData =
    statsData.monthlyNews?.length > 0
      ? statsData.monthlyNews
      : defaultMonthlyData;

  const maxChartValue = Math.max(
    ...monthlyData.map((item) => Number(item.value) || 0),
    1
  );

  // ACTIVITY

  const recentActivity = [
    {
      id: 1,
      title: tEnglish("Today's News"),
      description: `${statsData.todayNews || 0} news articles were created today.`,
      time: t("Live"),
      icon: CalendarDays,
      type: "success",
    },
    {
      id: 2,
      title: tEnglish("Published News"),
      description: `${statsData.publishedNews || 0} news articles are currently live on the website.`,
      time: t("Live"),
      icon: CheckCircle2,
      type: "green",
    },
    {
      id: 3,
      title: tEnglish("Draft News"),
      description: `${statsData.draftNews || 0} news articles are saved as drafts.`,
      time: t("Live"),
      icon: FileEdit,
      type: "red",
    },
    {
      id: 4,
      title: tEnglish("Total Articles"),
      description: `${statsData.totalNews || 0} news articles are managed by the Super Admin.`,
      time: t("Live"),
      icon: Newspaper,
      type: "success",
    },
  ];

  // STYLES

  const getStatStyle = (color) => {
    if (color === "red") {
      return {
        icon: "bg-brand-50 text-brand-700",
        border: "hover:border-brand-200",
      };
    }

    return {
      icon: "bg-brand-50 text-brand-600",
      border: "hover:border-brand-200",
    };
  };

  const getStatusStyle = (style) => {
    if (style === "green") {
      return {
        bg: "bg-brand-50",
        text: "text-brand-600",
        progress: "bg-brand-600",
      };
    }

    if (style === "red") {
      return {
        bg: "bg-brand-50",
        text: "text-brand-700",
        progress: "bg-brand-800",
      };
    }

    return {
      bg: "bg-surface",
      text: "text-ink-600",
      progress: "bg-gray-400",
    };
  };

  const getActivityStyle = (type) => {
    if (type === "red") {
      return "bg-brand-50 text-brand-700";
    }

    return "bg-brand-50 text-brand-600";
  };

  // LOADING

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-line border-t-red-600" />

          <p className="mt-4 text-sm text-ink-500">
            {t("Loading analytics...")}
          </p>
        </div>
      </div>
    );
  }

  // UI

  return (
    <div className="mx-auto max-w-7xl">

      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

        <div className="flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
            <BarChart3 size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
              {tEnglish("Analytics & Insights")}
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              {t("Monitor platform performance, news activity and user growth.")}
            </p>
          </div>

        </div>

        {/* PERIOD FILTER + REFRESH */}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

          <RefreshButton
            onClick={handleRefresh}
            refreshing={refreshing}
          />

          <div className="flex w-full rounded-xl border border-line bg-white p-1 sm:w-auto">

            {["Weekly", "Monthly", "Yearly"].map(
              (period) => (
                <button
                  key={period}
                  onClick={() =>
                    setActivePeriod(period)
                  }
                  className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
                    activePeriod === period
                      ? "bg-brand-800 text-white shadow-md shadow-brand-200"
                      : "text-ink-500 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {t(period)}
                </button>
              )
            )}

          </div>
        </div>
      </div>

      {/* MAIN STATS */}

      <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;
          const style = getStatStyle(stat.color);

          return (
            <div
              key={stat.title}
              className={`rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${style.border}`}
            >

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-medium text-ink-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-ink-900">
                    {stat.value.toLocaleString()}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${style.icon}`}
                >
                  <Icon size={22} />
                </div>

              </div>

              <div className="mt-5 flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs font-bold text-brand-600">
                  <Activity size={15} />
                  {t("Live")}
                </div>

                <span className="text-xs text-ink-400">
                  {t("backend data")}
                </span>
              </div>

            </div>
          );
        })}

      </div>

      {/* NEWS PERFORMANCE + STATUS */}

      <div className="mb-8 grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">

        {/* CHART */}

        <div className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-lg font-bold text-ink-900">
                {tEnglish("News Performance")}
              </h2>

              <p className="mt-1 text-sm text-ink-500">
                {t("News activity for the selected period.")}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">
              <Newspaper size={15} />

              {totalNews.toLocaleString()} {tEnglish("Total News")}
            </div>

          </div>

          <div
            aria-label={tEnglish("Monthly news activity")}
            role="region"
            tabIndex={0}
            className="min-w-0 overflow-x-auto scrollbar-slim"
          >
            <div className="flex h-70 min-w-90 items-end justify-between gap-2 border-b border-line px-2 sm:min-w-0 sm:gap-4">
              {monthlyData.map((item) => {
                const value = Number(item.value) || 0;

                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <span className="text-xs font-semibold text-ink-500">
                      {value}
                    </span>

                    <div
                      className="w-full rounded-t-xl bg-brand-800 transition-all duration-500 hover:bg-brand-900"
                      style={{
                        height: `${
                          (value / maxChartValue) * 100
                        }%`,
                        minHeight: value > 0 ? "4px" : "0px",
                      }}
                    />

                    <span className="text-xs font-medium text-ink-400">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* NEWS STATUS */}

        <div className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-6">

            <h2 className="text-lg font-bold text-ink-900">
              {tEnglish("News Status")}
            </h2>

            <p className="mt-1 text-sm text-ink-500">
              {t("Current news approval status.")}
            </p>

          </div>

          <div className="space-y-5">

            {newsStatus.map((item) => {

              const Icon = item.icon;
              const style = getStatusStyle(
                item.style
              );

              return (
                <div key={item.title}>

                  <div className="mb-2 flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
                      >
                        <Icon size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-ink-800">
                          {item.title}
                        </p>

                        <p className="text-xs text-ink-400">
                          {item.value} {t("articles")}
                        </p>
                      </div>

                    </div>

                    <span
                      className={`text-sm font-bold ${style.text}`}
                    >
                      {item.percentage}%
                    </span>

                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-surface">

                    <div
                      className={`h-full rounded-full ${style.progress}`}
                      style={{
                        width: `${item.percentage}%`,
                      }}
                    />

                  </div>

                </div>
              );
            })}

          </div>

          <div className="mt-7 border-t border-line pt-5">

            <div className="flex items-center justify-between">

              <span className="text-sm font-medium text-ink-500">
                {tEnglish("Total Articles")}
              </span>

              <span className="text-xl font-bold text-ink-900">
                {totalNews.toLocaleString()}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* BOTTOM SECTION */}

      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">

        {/* RECENT ACTIVITY */}

        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6">

            <div>
              <h2 className="font-bold text-ink-900">
                {tEnglish("Recent Activity")}
              </h2>

              <p className="mt-1 text-xs text-ink-500">
                {t("Latest platform activity.")}
              </p>
            </div>

            <button className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-red-700">
              {t("View All")}
              <ArrowUpRight size={16} />
            </button>

          </div>

          <div className="divide-y divide-gray-100">

            {recentActivity.map((activity) => {

              const Icon = activity.icon;

              return (
                <div
                  key={activity.id}
                  className="flex gap-4 p-5 transition hover:bg-red-50/30 sm:px-6"
                >

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${getActivityStyle(
                      activity.type
                    )}`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

                      <h3 className="text-sm font-semibold text-ink-800">
                        {activity.title}
                      </h3>

                      <span className="shrink-0 text-xs text-ink-400">
                        {activity.time}
                      </span>

                    </div>

                    <p className="mt-1 text-sm leading-6 text-ink-500">
                      {activity.description}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* PLATFORM HEALTH */}

        <div className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Activity size={21} />
            </div>

            <div>

              <h2 className="font-bold text-ink-900">
                {tEnglish("Platform Health")}
              </h2>

              <p className="text-xs text-ink-500">
                {t("Current platform overview")}
              </p>

            </div>

          </div>

          {/* UNIQUE HEALTH INFORMATION */}

          <div className="mt-7 space-y-4">

            {/* PUBLISH RATE */}

            <div className="rounded-xl border border-line bg-surface-muted p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm font-medium text-ink-600">
                  {tEnglish("Published")}
                </span>

                <span className="text-sm font-bold text-brand-600">
                  {calculatePercentage(
                    statsData.publishedNews || 0
                  )}
                  %
                </span>

              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">

                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{
                    width: `${calculatePercentage(
                      statsData.publishedNews || 0
                    )}%`,
                  }}
                />

              </div>

            </div>

            {/* DRAFTS */}

            <div className="rounded-xl border border-line bg-surface-muted p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm font-medium text-ink-600">
                  {tEnglish("Drafts")}
                </span>

                <span className="text-sm font-bold text-brand-700">
                  {calculatePercentage(
                    statsData.draftNews || 0
                  )}
                  %
                </span>

              </div>

              <p className="mt-1 text-xs text-ink-400">
                {t("News articles not published yet")}
              </p>

            </div>

            {/* THIS WEEK */}

            <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-white p-2 text-brand-700 shadow-sm">
                  <CalendarDays size={19} />
                </div>

                <div>

                  <p className="text-sm font-bold text-ink-800">
                    {tEnglish("This Week's News")}
                  </p>

                  <p className="mt-1 text-xs text-ink-500">
                    {t("Created in the current week")} ·{" "}
                    <span className="font-bold text-brand-700">
                      {statsData.weekNews || 0}
                    </span>
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Analytics;