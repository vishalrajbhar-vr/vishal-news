import axios from "axios";

import { getAuthToken } from "../utils/auth";

// NEWS API SERVICE (SUPER ADMIN ONLY)

const API_BASE_URL =
  import.meta.env.VITE_API_URL;

// REQUEST HELPERS

const authHeaders = () => {
  const token = getAuthToken();

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const errorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

// REGIONS + DISTRICTS

export const fetchRegions = async () => {
  const response = await axios.get(
    `${API_BASE_URL}/news/regions`,
    authHeaders()
  );

  return response.data.regions || [];
};

export const fetchBreakingNews = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/news/breaking`);

    return {
      success: true,
      breakingNews: response.data.breakingNews || [],
    };
  } catch (error) {
    return {
      success: false,
      breakingNews: [],
      message: errorMessage(error, "Failed to load breaking news"),
    };
  }
};

export const createBreakingNews = async (payload) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/news/breaking`,
      payload,
      {
        ...authHeaders(),
        headers: {
          ...authHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      success: true,
      breakingNews: response.data.breakingNews,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to create breaking news"),
    };
  }
};

export const updateBreakingNews = async (id, payload) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/news/breaking/${id}`,
      payload,
      {
        ...authHeaders(),
        headers: {
          ...authHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      success: true,
      breakingNews: response.data.breakingNews,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to update breaking news"),
    };
  }
};

export const deleteBreakingNews = async (id) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/news/breaking/${id}`,
      authHeaders()
    );

    return {
      success: true,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to delete breaking news"),
    };
  }
};

// LIST NEWS

export const fetchNewsList = async ({
  status,
  search,
} = {}) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/news/all`,
      {
        ...authHeaders(),
        params: {
          ...(status && status !== "ALL" ? { status } : {}),
          ...(search?.trim() ? { search: search.trim() } : {}),
        },
      }
    );

    return {
      success: true,
      news: response.data.news || [],
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      news: [],
      message: errorMessage(error, "Failed to load news"),
    };
  }
};

// SINGLE NEWS

export const fetchNewsById = async (id) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/news/${id}`,
      authHeaders()
    );

    return {
      success: true,
      news: response.data.news,
    };
  } catch (error) {
    return {
      success: false,
      news: null,
      message: errorMessage(error, "Failed to load news"),
    };
  }
};

// CREATE NEWS

export const createNewsItem = async (formData) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/news`,
      formData,
      {
        ...authHeaders(),
        headers: {
          ...authHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      success: true,
      news: response.data.news,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to create news"),
    };
  }
};

// UPDATE NEWS

export const updateNewsItem = async (id, formData) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/news/${id}`,
      formData,
      {
        ...authHeaders(),
        headers: {
          ...authHeaders().headers,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      success: true,
      news: response.data.news,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to update news"),
    };
  }
};

// PUBLISH NEWS (DRAFT -> PUBLISHED)

export const publishNews = async (id) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/news/${id}/publish`,
      {},
      authHeaders()
    );

    return {
      success: true,
      news: response.data.news,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(
        error,
        "Failed to publish news"
      ),
    };
  }
};

export const rejectNews = async (id, reason) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/news/${id}/reject`,
      { reason },
      authHeaders()
    );

    return {
      success: true,
      news: response.data.news,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to reject news"),
    };
  }
};

// UNPUBLISH NEWS (PUBLISHED -> DRAFT)

export const unpublishNews = async (id) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/news/${id}/unpublish`,
      {},
      authHeaders()
    );

    return {
      success: true,
      news: response.data.news,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(
        error,
        "Failed to unpublish news"
      ),
    };
  }
};

// DELETE NEWS

export const deleteNews = async (id) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/news/${id}`,
      authHeaders()
    );

    return {
      success: true,
      message: response.data.message,
    };
  } catch (error) {
    return {
      success: false,
      message: errorMessage(error, "Failed to delete news"),
    };
  }
};