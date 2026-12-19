import React, { useState } from "react";
import {
  Users as UsersIcon,
  Search,
  Plus,
  Edit3,
  Trash2,
  MoreHorizontal,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  XCircle,
  Eye,
  Ban,
  Filter,
  X,
  UserPlus,
} from "lucide-react";
import RefreshButton from "./components/RefreshButton";
import { useLanguage } from "../../context/LanguageContext";

function Users() {
  const { t, tEnglish } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    window.location.reload();
  };

  const usersData = [
    {
      id: 1,
      name: "Aman Verma",
      email: "aman@example.com",
      phone: "+91 9876543210",
      district: "Lucknow",
      status: "Active",
      joined: "12 Aug 2026",
    },
    {
      id: 2,
      name: "Priya Singh",
      email: "priya@example.com",
      phone: "+91 9876543211",
      district: "Kanpur",
      status: "Active",
      joined: "10 Aug 2026",
    },
    {
      id: 3,
      name: "Rohit Yadav",
      email: "rohit@example.com",
      phone: "+91 9876543212",
      district: "Varanasi",
      status: "Blocked",
      joined: "08 Aug 2026",
    },
    {
      id: 4,
      name: "Neha Sharma",
      email: "neha@example.com",
      phone: "+91 9876543213",
      district: "Prayagraj",
      status: "Active",
      joined: "05 Aug 2026",
    },
    {
      id: 5,
      name: "Vikas Kumar",
      email: "vikas@example.com",
      phone: "+91 9876543214",
      district: "Agra",
      status: "Inactive",
      joined: "02 Aug 2026",
    },
    {
      id: 6,
      name: "Pooja Verma",
      email: "pooja@example.com",
      phone: "+91 9876543215",
      district: "Gorakhpur",
      status: "Active",
      joined: "01 Aug 2026",
    },
  ];

  const filteredUsers = usersData.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.district.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || user.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeUsers = usersData.filter(
    (user) => user.status === "Active"
  ).length;

  const inactiveUsers = usersData.filter(
    (user) => user.status === "Inactive"
  ).length;

  const blockedUsers = usersData.filter(
    (user) => user.status === "Blocked"
  ).length;

  const getStatusStyle = (status) => {
    if (status === "Active") {
      return "bg-brand-50 text-brand-700";
    }

    if (status === "Blocked") {
      return "bg-brand-50 text-brand-700";
    }

    return "bg-surface text-ink-600";
  };

  const getStatusIcon = (status) => {
    if (status === "Active") {
      return <CheckCircle2 size={14} />;
    }

    if (status === "Blocked") {
      return <Ban size={14} />;
    }

    return <XCircle size={14} />;
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg shadow-brand-200">
            <UsersIcon size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
              {tEnglish("User Management")}
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              {t("Manage all registered users and their account access.")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

          <RefreshButton
            onClick={handleRefresh}
            refreshing={refreshing}
            label={t("Refresh Users")}
          />

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900"
          >
            <Plus size={18} />
            {t("Add User")}
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-500">
                {tEnglish("Total Users")}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-ink-900">
                {usersData.length}
              </h2>
            </div>

            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <UsersIcon size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-500">
                {tEnglish("Active Users")}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-brand-600">
                {activeUsers}
              </h2>
            </div>

            <div className="rounded-xl bg-brand-50 p-3 text-brand-600">
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-500">
                {tEnglish("Inactive Users")}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-ink-600">
                {inactiveUsers}
              </h2>
            </div>

            <div className="rounded-xl bg-surface p-3 text-ink-600">
              <XCircle size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink-500">
                {tEnglish("Blocked Users")}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-brand-700">
                {blockedUsers}
              </h2>
            </div>

            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <Ban size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & FILTER */}
      <div className="mb-6 rounded-2xl border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
            />

            <input
              type="text"
              placeholder={tEnglish("Search by name, email or district...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-line py-3 pl-11 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-4 focus:ring-red-50"
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-sm font-medium text-ink-600 outline-none focus:border-navy-600 md:w-45"
            >
              <option value="All">{tEnglish("All Status")}</option>
              <option value="Active">{tEnglish("Active")}</option>
              <option value="Inactive">{tEnglish("Inactive")}</option>
              <option value="Blocked">{tEnglish("Blocked")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold text-ink-900">
              {tEnglish("All Registered Users")}
            </h2>

            <p className="mt-1 text-xs text-ink-500">
              {t("Showing")} {filteredUsers.length} {t("users")}
            </p>
          </div>

          <button className="rounded-lg p-2 text-ink-400 transition hover:bg-surface">
            <MoreHorizontal size={20} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-262.5">
            <thead className="bg-surface-muted">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("User")}
                </th>

                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("Contact")}
                </th>

                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("District")}
                </th>

                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("Joined Date")}
                </th>

                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("Status")}
                </th>

                <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-ink-400">
                  {tEnglish("Actions")}
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-t border-line transition hover:bg-red-50/30"
                >
                  {/* USER */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-brand-600 to-navy-700 text-sm font-bold text-white">
                        {user.name.charAt(0)}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-ink-900">
                          {user.name}
                        </p>

                        <p className="mt-1 text-xs text-ink-400">
                          {t("User ID")}: #{user.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* CONTACT */}
                  <td className="px-5 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-ink-600">
                        <Mail size={14} />
                        {user.email}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-ink-400">
                        <Phone size={13} />
                        {user.phone}
                      </div>
                    </div>
                  </td>

                  {/* DISTRICT */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-ink-600">
                      <MapPin size={15} className="text-brand-500" />
                      {user.district}
                    </div>
                  </td>

                  {/* JOINED DATE */}
                  <td className="px-5 py-4">
                    <span className="text-sm font-medium text-ink-600">
                      {user.joined}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        user.status
                      )}`}
                    >
                      {getStatusIcon(user.status)}
                      {user.status}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="px-5 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        title={t("View User")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-ink-600 transition hover:bg-gray-800 hover:text-white"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title={t("Edit User")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition hover:bg-brand-600 hover:text-white"
                      >
                        <Edit3 size={16} />
                      </button>

                      <button
                        title={t("Block User")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-brand-800 hover:text-white"
                      >
                        <Ban size={16} />
                      </button>

                      <button
                        title={t("Delete User")}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-ink-500 transition hover:bg-gray-800 hover:text-white"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-ink-400">
                        <UsersIcon size={26} />
                      </div>

                      <h3 className="mt-4 font-semibold text-ink-800">
                        {tEnglish("No Users Found")}
                      </h3>

                      <p className="mt-1 text-sm text-ink-500">
                        {tEnglish("Try changing your search or status filter.")}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD USER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-ink-900">
                  {tEnglish("Add New User")}
                </h2>

                <p className="mt-1 text-sm text-ink-500">
                  {t("Create a new user account.")}
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-2 text-ink-400 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">
                    {t("Full Name")}
                  </label>

                  <input
                    type="text"
                    placeholder={t("Enter full name")}
                    className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">
                    {t("Phone Number")}
                  </label>

                  <input
                    type="tel"
                    placeholder="+91 9876543210"
                    className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  {t("Email Address")}
                </label>

                <input
                  type="email"
                  placeholder="user@example.com"
                  className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  {t("District")}
                </label>

                <input
                  type="text"
                  placeholder={t("Enter district")}
                  className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none focus:border-navy-600 focus:ring-4 focus:ring-navy-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  {t("Password")}
                </label>

                <input
                  type="password"
                  placeholder={t("Create temporary password")}
                  className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-line px-6 py-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink-600 transition hover:bg-surface-muted"
              >
                {t("Cancel")}
              </button>

              <button className="flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900">
                <UserPlus size={17} />
                {t("Create User")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
