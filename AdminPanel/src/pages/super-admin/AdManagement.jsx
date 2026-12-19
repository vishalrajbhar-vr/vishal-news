import React, { useEffect, useState } from "react";
import {
  Megaphone,
  Plus,
  Image as ImageIcon,
  Link as LinkIcon,
  Upload,
  X,
  Edit,
  Trash2,
  Eye,
  Send,
  Loader2,
  CheckCircle,
  Clock,
} from "lucide-react";

import { getAuthToken } from "../../utils/auth";
import {
  englishUiMessage,
  showErrorToast,
  showSuccessToast,
} from "../../utils/toast";

const API_URL = import.meta.env.VITE_API_URL;

const AdManagement = () => {
  // STATES

  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    link: "",
    adImage: null,
  });

  // GET TOKEN

  const getToken = () => {
    return (
      getAuthToken());
  };

  // FETCH ADS

  const fetchAds = async () => {
    try {
      setLoading(true);

      const token = getToken();

      const response = await fetch(`${API_URL}/ads`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setAds(data.ads || []);
      } else {
        console.error(data.message || "Failed to fetch ads");
        showErrorToast(data.message, "Failed to fetch advertisements.");
      }
    } catch (error) {
      console.error("FETCH ADS ERROR:", error);
      showErrorToast(error?.message, "Failed to fetch advertisements.");
    } finally {
      setLoading(false);
    }
  };

  // INITIAL LOAD

  useEffect(() => {
    fetchAds();
  }, []);

  // INPUT CHANGE

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // IMAGE CHANGE

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showErrorToast("Please select a JPG, JPEG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showErrorToast("Image size must be less than 5 MB.");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      adImage: file,
    }));

    setPreviewImage(URL.createObjectURL(file));
  };

  // OPEN CREATE FORM

  const openCreateForm = () => {
    setEditingAd(null);

    setFormData({
      title: "",
      link: "",
      adImage: null,
    });

    setPreviewImage(null);
    setShowForm(true);
  };

  // OPEN EDIT FORM

  const openEditForm = (ad) => {
    setEditingAd(ad);

    setFormData({
      title: ad.title || "",
      link: ad.link || "",
      adImage: null,
    });

    setPreviewImage(ad.image || null);
    setShowForm(true);
  };

  // CLOSE FORM

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setEditingAd(null);

    setFormData({
      title: "",
      link: "",
      adImage: null,
    });

    setPreviewImage(null);
  };

  // CREATE / UPDATE AD

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showErrorToast("Please enter an ad title.");
      return;
    }

    if (!editingAd && !formData.adImage) {
      showErrorToast("Please select an ad image.");
      return;
    }

    try {
      setSubmitting(true);

      const token = getToken();

      const body = new FormData();

      body.append("title", formData.title.trim());
      body.append("link", formData.link.trim());

      if (formData.adImage) {
        body.append("adImage", formData.adImage);
      }

      const url = editingAd
        ? `${API_URL}/ads/${editingAd._id}`
        : `${API_URL}/ads`;

      const response = await fetch(url, {
        method: editingAd ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      showSuccessToast(
        editingAd
          ? "Ad updated successfully."
          : "Ad created successfully as Draft."
      );

      closeForm();
      fetchAds();
    } catch (error) {
      console.error("SAVE AD ERROR:", error);
      showErrorToast(
        englishUiMessage(error.message, "Failed to save the ad."),
        "Failed to save the ad."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // PUBLISH AD

  const handlePublish = async (id) => {
    const confirmPublish = window.confirm(
      "Publish this advertisement? You can have up to 4 published advertisements at the same time.",
    );

    if (!confirmPublish) return;

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/ads/${id}/publish`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to publish ad.");
      }

      showSuccessToast("Ad published successfully.");

      fetchAds();
    } catch (error) {
      console.error("PUBLISH AD ERROR:", error);
      showErrorToast(
        englishUiMessage(error.message, "Failed to publish the ad."),
        "Failed to publish the ad."
      );
    }
  };

  // DELETE AD

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this ad?",
    );

    if (!confirmDelete) return;

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/ads/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete ad.");
      }

      showSuccessToast("Ad deleted successfully.");

      fetchAds();
    } catch (error) {
      console.error("DELETE AD ERROR:", error);
      showErrorToast(
        englishUiMessage(error.message, "Failed to delete the ad."),
        "Failed to delete the ad."
      );
    }
  };

  // FORMAT DATE

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const publishedAdsCount = ads.filter(
    (ad) => ad.status === "PUBLISHED"
  ).length;

  // UI

  return (
    <div className="min-h-screen bg-surface-muted p-4 sm:p-6 lg:p-8">

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-800 text-white shadow-lg shadow-brand-200">
              <Megaphone size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-ink-900">
                Ad Management
              </h1>

              <p className="mt-1 text-sm text-ink-500">
                Create, manage and publish advertisements
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900"
        >
          <Plus size={19} />
          Create Ad
        </button>
      </div>

      <div className="mb-6 rounded-2xl border border-navy-100 bg-linear-to-r from-navy-50 to-accent-50 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
            <Megaphone size={18} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink-900">
              Advertisement Publishing
            </h3>

            <p className="mt-1 text-xs leading-5 text-ink-600">
              You can publish up to 4 advertisements at the same time.
              Publishing another advertisement is allowed only when
              fewer than 4 advertisements are currently published.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white shadow-sm">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-5">
            <div>
              <h2 className="text-base font-bold text-ink-900">
                All Advertisements
              </h2>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${publishedAdsCount >= 4
                ? "bg-red-100 text-red-700"
                : "bg-brand-100 text-brand-700"
                }`}
            >
              {publishedAdsCount}/4 Published
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-70 items-center justify-center">
            <div className="flex items-center gap-2 text-sm text-ink-500">
              <Loader2 className="animate-spin" size={20} />
              Loading advertisements...
            </div>
          </div>
        ) : ads.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <Megaphone size={30} />
            </div>

            <h3 className="mt-4 text-base font-bold text-ink-900">
              No advertisements yet
            </h3>

            <p className="mt-1 max-w-md text-sm text-ink-500">
              Create your first advertisement to display it on the public
              website.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-5 flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-900"
            >
              <Plus size={18} />
              Create First Ad
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {ads.map((ad) => (
              <div key={ad._id} className="p-5 transition hover:bg-gray-50/70">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                  {/* IMAGE */}

                  <div
                    className="group relative h-44 w-full shrink-0 cursor-pointer overflow-hidden rounded-xl bg-surface sm:h-48 lg:w-72"
                    onClick={() => setPreviewImage(ad.image)}
                  >
                    <img
                      src={ad.image}
                      alt={ad.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
                      <Eye
                        size={22}
                        className="text-white opacity-0 transition group-hover:opacity-100"
                      />
                    </div>
                  </div>

                  {/* DETAILS */}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {ad.status === "PUBLISHED" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-bold text-brand-700">
                          <CheckCircle size={13} />
                          PUBLISHED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-bold text-ink-600">
                          <Clock size={13} />
                          DRAFT
                        </span>
                      )}
                    </div>

                    <h3 className="truncate text-lg font-bold text-ink-900">
                      {ad.title}
                    </h3>

                    {ad.link && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                        <LinkIcon size={14} />

                        <span className="max-w-md truncate">{ad.link}</span>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-400">
                      <span>Created: {formatDate(ad.createdAt)}</span>

                      {ad.publishedAt && (
                        <span>Published: {formatDate(ad.publishedAt)}</span>
                      )}
                    </div>
                  </div>

                  {/* ACTIONS */}

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {ad.status !== "PUBLISHED" && (
                      <button
                        onClick={() => handlePublish(ad._id)}
                        className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-900"
                      >
                        <Send size={15} />
                        Publish
                      </button>
                    )}

                    <button
                      onClick={() => openEditForm(ad)}
                      className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Edit size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(ad._id)}
                      className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-red-100"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-ink-900">
                  {editingAd ? "Edit Advertisement" : "Create Advertisement"}
                </h2>

                <p className="mt-1 text-xs text-ink-500">
                  {editingAd
                    ? "Update your advertisement details"
                    : "Add a new advertisement for the website"}
                </p>
              </div>

              <button
                onClick={closeForm}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-500 transition hover:bg-surface hover:text-ink-900"
              >
                <X size={19} />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {/* TITLE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  Advertisement Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter advertisement title"
                  className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* LINK */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  Advertisement Link
                  <span className="ml-1 text-xs font-normal text-ink-400">
                    (Optional)
                  </span>
                </label>

                <div className="relative">
                  <LinkIcon
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
                  />

                  <input
                    type="url"
                    name="link"
                    value={formData.link}
                    onChange={handleChange}
                    placeholder="https://example.com"
                    className="w-full rounded-xl border border-line-strong py-3 pl-11 pr-4 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>

              {/* IMAGE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-ink-700">
                  Advertisement Image
                </label>

                <label className="group relative flex min-h-57.5 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-muted transition hover:border-red-300 hover:bg-red-50/30">
                  {previewImage ? (
                    <>
                      <img
                        src={previewImage}
                        alt="Ad preview"
                        className="absolute inset-0 h-full w-full object-contain"
                      />

                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                        <div className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-ink-800">
                          Change Image
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                        <ImageIcon size={27} />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-ink-700">
                        Upload Advertisement Image
                      </p>

                      <p className="mt-1 text-xs text-ink-400">
                        JPG, JPEG, PNG or WEBP • Max 5 MB
                      </p>

                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-brand-700 shadow-sm">
                        <Upload size={15} />
                        Choose Image
                      </div>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-800 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" size={17} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      {editingAd ? "Update Ad" : "Create Ad"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewImage && !showForm && (
        <div
          className="fixed inset-0 z-110 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={22} />
          </button>

          <img
            src={previewImage}
            alt="Advertisement preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

export default AdManagement;
