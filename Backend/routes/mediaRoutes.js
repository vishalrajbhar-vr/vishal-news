import express from "express";

const router = express.Router();

// MEDIA ROUTES

const disabledMediaEndpoint = (name) => (req, res) => {
  return res.status(410).json({
    success: false,
    message: `${name} is disabled. Manage images through Super Admin news.`,
  });
};

router.get("/", disabledMediaEndpoint("Media library"));
router.delete("/:id", disabledMediaEndpoint("Media delete"));

export default router;
