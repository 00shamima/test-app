import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";
import { uniqueSlug } from "../utils/slug.js";
import { visibilityFilter } from "../utils/visibility.js";
import { uploadToStorage, deleteFromStorage } from "../lib/supabase.js";

const router = Router();
const prisma = new PrismaClient();
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 } 
});

router.get("/", optionalAuth, async (req, res) => {
  try {
    const visFilter = visibilityFilter(req.user);
    const products  = await prisma.product.findMany({
      where: { ...visFilter },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { contents: true } } },
    });
    res.json({ products });
  } catch (e) {
    console.error("GET /api/products error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.get("/all", optionalAuth, async (req, res) => {
  try {
    const visFilter = visibilityFilter(req.user);
    const products  = await prisma.product.findMany({
      where: { ...visFilter },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { contents: true } } },
    });
    res.json({ products });
  } catch (e) {
    console.error("GET /api/products/all error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.post("/", authenticate, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, description, icon, color, isActive, sortOrder, visibility } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ error: "Product name is required" });
    }

    const slug = await uniqueSlug("product", name);

    let imageUrl = null;
    if (req.file) {
      try {
        const ext  = req.file.originalname.split(".").pop();
        const path = `products/${slug}-${Date.now()}.${ext}`;
        imageUrl   = await uploadToStorage(req.file.buffer, path, req.file.mimetype);
      } catch (uploadErr) {
        console.error("Image upload error:", uploadErr);
        return res.status(500).json({ error: "Failed to upload image" });
      }
    }

    const product = await prisma.product.create({
      data: {
        name:        name.trim(),
        slug,
        description: description?.trim() || null,
        icon:        icon || null,
        color:       color || "#7c3aed",
        imageUrl,
        visibility:  visibility || "PUBLIC",
        isActive:    isActive !== undefined ? (isActive === "true" || isActive === true) : true,
        sortOrder:   Number(sortOrder) || 0,
      },
      include: { _count: { select: { contents: true } } },
    });

    res.status(201).json({ message: "Product created successfully", product });
  } catch (e) {
    console.error("POST /api/products error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.put("/:id", authenticate, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Product not found" });
    }

    const { name, description, icon, color, isActive, sortOrder, visibility, removeImage } = req.body;

    const data = {};
    if (name && name.trim()) {
      data.name = name.trim();
      data.slug = await uniqueSlug("product", name, id);
    }
    if (description !== undefined) data.description = description?.trim() || null;
    if (icon        !== undefined) data.icon        = icon || null;
    if (color)                     data.color       = color;
    if (visibility  !== undefined) data.visibility  = visibility;
    if (isActive    !== undefined) data.isActive    = isActive === "true" || isActive === true;
    if (sortOrder   !== undefined) data.sortOrder   = Number(sortOrder);

    if (req.file) {
      try {
        if (existing.imageUrl) await deleteFromStorage(existing.imageUrl);
        const slug = data.slug || existing.slug;
        const ext  = req.file.originalname.split(".").pop();
        const path = `products/${slug}-${Date.now()}.${ext}`;
        data.imageUrl = await uploadToStorage(req.file.buffer, path, req.file.mimetype);
      } catch (uploadErr) {
        console.error("Image upload error:", uploadErr);
        return res.status(500).json({ error: "Failed to upload image" });
      }
    } else if (removeImage === "true" || removeImage === true) {
      if (existing.imageUrl) {
        try { await deleteFromStorage(existing.imageUrl); } catch (err) {
          console.error("Image delete error:", err);
        }
      }
      data.imageUrl = null;
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { _count: { select: { contents: true } } },
    });

    res.status(200).json({ message: "Product updated successfully", product });
  } catch (e) {
    console.error("PUT /api/products/:id error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (existing.imageUrl) {
      try { await deleteFromStorage(existing.imageUrl); } catch (err) {
        console.error("Image delete error:", err);
      }
    }

    await prisma.product.delete({ where: { id } });
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (e) {
    console.error("DELETE /api/products/:id error:", e);
    if (e.code === "P2014" || e.code === "P2003") {
      return res.status(400).json({
        error: "Cannot delete product with existing content. Please delete related items first.",
      });
    }
    res.status(500).json({ error: e.message });
  }
});

export default router;