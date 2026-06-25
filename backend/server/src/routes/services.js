import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";
import { uniqueSlug } from "../utils/slug.js";
import { visibilityFilter } from "../utils/visibility.js";
import { uploadToStorage, deleteFromStorage } from "../lib/supabase.js";

const router  = Router();
const prisma  = new PrismaClient();
const upload  = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 } 
});

router.get("/", optionalAuth, async (req, res) => {
  try {
    const visFilter = visibilityFilter(req.user);
    const services  = await prisma.service.findMany({
      where: { ...visFilter },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { contents: true } } },
    });
    res.status(200).json({ services });
  } catch (e) {
    console.error("GET /api/services error:", e);
    res.status(500).json({ error: e.message || "Failed to fetch services" });
  }
});

router.get("/all", optionalAuth, async (req, res) => {
  try {
    const visFilter = visibilityFilter(req.user);
    const services = await prisma.service.findMany({
      where: { ...visFilter },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { 
        _count: { 
          select: { contents: true } 
        } 
      },
    });
    res.status(200).json({ services });
  } catch (e) {
    console.error("GET /api/services/all error:", e);
    res.status(500).json({ error: e.message || "Failed to fetch services" });
  }
});

router.post("/", authenticate, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, description, color, sortOrder, visibility } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Service name is required" });
    }
    
    const slug = await uniqueSlug("service", name);

    let imageUrl = null;
    if (req.file) {
      try {
        const ext  = req.file.originalname.split(".").pop();
        const path = `services/${slug}-${Date.now()}.${ext}`;
        imageUrl   = await uploadToStorage(req.file.buffer, path, req.file.mimetype);
      } catch (uploadErr) {
        console.error("Image upload error:", uploadErr);
        return res.status(500).json({ error: "Failed to upload image" });
      }
    }

    const service = await prisma.service.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        imageUrl,
        color: color || "#1500fc",
        visibility: visibility || "PUBLIC",
        isActive: true,
        sortOrder: Number(sortOrder) || 0,
      },
      include: { _count: { select: { contents: true } } },
    });
    
    res.status(201).json({ 
      message: "Service created successfully",
      service 
    });
  } catch (e) {
    console.error("POST /api/services error:", e);
    res.status(500).json({ error: e.message || "Failed to create service" });
  }
});

router.put("/:id", authenticate, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, color, sortOrder, visibility, removeImage } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid service ID" });
    }

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Service not found" });
    }

    const data = {};
    
    if (name && name.trim()) { 
      data.name = name.trim();
      data.slug = await uniqueSlug("service", name, id);
    }
    
    if (description !== undefined) {
      data.description = description?.trim() || null;
    }
    
    if (color) {
      data.color = color;
    }
    
    if (visibility) {
      data.visibility = visibility;
    }
    
    if (sortOrder !== undefined) {
      data.sortOrder = Number(sortOrder) || 0;
    }

    if (req.file) {
      try {
        if (existing.imageUrl) {
          await deleteFromStorage(existing.imageUrl);
        }
        const slug = data.slug || existing.slug;
        const ext = req.file.originalname.split(".").pop();
        const path = `services/${slug}-${Date.now()}.${ext}`;
        data.imageUrl = await uploadToStorage(req.file.buffer, path, req.file.mimetype);
      } catch (uploadErr) {
        console.error("Image upload error:", uploadErr);
        return res.status(500).json({ error: "Failed to upload image" });
      }
    } else if (removeImage === "true" || removeImage === true) {
      if (existing.imageUrl) {
        try {
          await deleteFromStorage(existing.imageUrl);
        } catch (deleteErr) {
          console.error("Image delete error:", deleteErr);
        }
      }
      data.imageUrl = null;
    }

    const service = await prisma.service.update({ 
      where: { id }, 
      data,
      include: { _count: { select: { contents: true } } },
    });
    
    res.status(200).json({ 
      message: "Service updated successfully",
      service 
    });
  } catch (e) {
    console.error("PUT /api/services/:id error:", e);
    res.status(500).json({ error: e.message || "Failed to update service" });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid service ID" });
    }

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Service not found" });
    }

    if (existing.imageUrl) {
      try {
        await deleteFromStorage(existing.imageUrl);
      } catch (deleteErr) {
        console.error("Image delete error:", deleteErr);
      }
    }

    await prisma.service.delete({ where: { id } });
    
    res.status(200).json({ message: "Service deleted successfully" });
  } catch (e) {
    console.error("DELETE /api/services/:id error:", e);
    
    if (e.code === "P2014" || e.code === "P2003") {
      return res.status(400).json({ 
        error: "Cannot delete service with existing content. Please delete related items first." 
      });
    }
    
    res.status(500).json({ error: e.message || "Failed to delete service" });
  }
});

export default router;