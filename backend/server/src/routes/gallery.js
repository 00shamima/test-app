import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import path from "path";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { visibilityFilter } from "../utils/visibility.js";
import { uploadToStorage, deleteFromStorage } from "../lib/supabase.js";

const router = Router();
const prisma = new PrismaClient();


async function handleFileUpload(file) {
  if (!file) return {};

  const ext         = path.extname(file.originalname) || "";
  const storagePath = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  const publicUrl = await uploadToStorage(file.buffer, storagePath, file.mimetype);

  return {
    fileUrl:      publicUrl,
    thumbnailUrl: file.mimetype.startsWith("image/") ? publicUrl : null,
    fileName:     file.originalname,
    fileSize:     file.size,
    mimeType:     file.mimetype,
  };
}


function buildSearchWhere(search) {
  if (!search || !search.trim()) return {};
  const q = search.trim();
  return {
    OR: [
      { title:       { contains: q } },
      { description: { contains: q } },
      { credits:     { contains: q } },
      { service:     { name: { contains: q } } },
      { product:     { name: { contains: q } } },
      {
        tags: {
          some: {
            tag: { name: { contains: q } },
          },
        },
      },
    ],
  };
}


router.get("/", optionalAuth, async (req, res) => {
  try {
    const {
      limit   = 50,
      sortBy  = "createdAt",
      sortDir = "desc",
      serviceId,
      productId,
      search,
      tagIds,
      tagSlugs,
    } = req.query;

    const searchWhere = buildSearchWhere(search);

    let tagFilter = {};
    if (tagIds) {
      const ids = tagIds.split(",").map(Number).filter(Boolean);
      if (ids.length > 0) {
        tagFilter = {
          tags: {
            some: {
              tagId: { in: ids },
            },
          },
        };
      }
    } else if (tagSlugs) {
      const slugList = tagSlugs.split(",").map(s => s.trim()).filter(Boolean);
      if (slugList.length > 0) {
        tagFilter = {
          tags: {
            some: {
              tag: { slug: { in: slugList } },
            },
          },
        };
      }
    }

    const where = {
      isActive: true,
      ...visibilityFilter(req.user),
      ...(serviceId ? { serviceId: Number(serviceId) } : {}),
      ...(productId ? { productId: Number(productId) } : {}),
      ...searchWhere,
      ...tagFilter,
    };

    const contents = await prisma.galleryContent.findMany({
      where,
      take:     Number(limit),
      orderBy:  { [sortBy]: sortDir },
      include: {
        service: true,
        product: true,
        tags:    { include: { tag: true } },
      },
    });

    res.json({ contents });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



router.get("/personalized", optionalAuth, async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    if (!req.user) {
      const contents = await prisma.galleryContent.findMany({
        where: { isActive: true, visibility: "PUBLIC" },
        take: Number(limit),
        orderBy: [{ viewCount: "desc" }, { createdAt: "desc" }],
        include: { service: true, product: true, tags: { include: { tag: true } } },
      });
      return res.json({ contents, personalized: false });
    }

    const [interests, recentViews, likes] = await Promise.all([
      prisma.userInterest.findMany({ where: { userId: req.user.id } }),
      prisma.recentlyViewed.findMany({
        where: { userId: req.user.id },
        orderBy: { viewedAt: "desc" },
        take: 25,
        include: { content: { select: { serviceId: true, productId: true } } },
      }),
      prisma.userContentInteraction.findMany({
        where: { userId: req.user.id, liked: true },
        include: { content: { select: { serviceId: true, productId: true } } },
      }),
    ]);

    const serviceIds = new Set();
    const productIds = new Set();

    interests.forEach(i => {
      if (i.serviceId) serviceIds.add(i.serviceId);
      if (i.productId) productIds.add(i.productId);
    });
    recentViews.forEach(v => {
      if (v.content?.serviceId) serviceIds.add(v.content.serviceId);
      if (v.content?.productId) productIds.add(v.content.productId);
    });
    likes.forEach(l => {
      if (l.content?.serviceId) serviceIds.add(l.content.serviceId);
      if (l.content?.productId) productIds.add(l.content.productId);
    });

    const hasSignal = serviceIds.size > 0 || productIds.size > 0;

    const where = {
      isActive: true,
      ...visibilityFilter(req.user),
      ...(hasSignal
        ? {
            OR: [
              ...(serviceIds.size ? [{ serviceId: { in: [...serviceIds] } }] : []),
              ...(productIds.size ? [{ productId: { in: [...productIds] } }] : []),
            ],
          }
        : {}),
    };

    let contents = await prisma.galleryContent.findMany({
      where,
      take: Number(limit),
      orderBy: [{ viewCount: "desc" }, { createdAt: "desc" }],
      include: { service: true, product: true, tags: { include: { tag: true } } },
    });

    if (contents.length < Number(limit)) {
      const excludeIds = contents.map(c => c.id);
      const fillerCount = Number(limit) - contents.length;
      const filler = await prisma.galleryContent.findMany({
        where: {
          isActive: true,
          ...visibilityFilter(req.user),
          id: { notIn: excludeIds },
        },
        take: fillerCount,
        orderBy: [{ viewCount: "desc" }, { createdAt: "desc" }],
        include: { service: true, product: true, tags: { include: { tag: true } } },
      });
      contents = [...contents, ...filler];
    }

    res.json({ contents, personalized: hasSignal });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/admin", authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      limit       = 20,
      page        = 1,
      sortBy      = "createdAt",
      sortDir     = "desc",
      serviceId,
      productId,
      contentType,
      visibility,
      search,
      tagIds,
    } = req.query;

    const skip  = (Number(page) - 1) * Number(limit);

    const searchWhere = buildSearchWhere(search);

    
    let tagFilter = {};
    if (tagIds) {
      const ids = tagIds.split(",").map(Number).filter(Boolean);
      if (ids.length > 0) {
        tagFilter = {
          tags: {
            some: {
              tagId: { in: ids },
            },
          },
        };
      }
    }

    const where = {
      ...(serviceId   ? { serviceId:   Number(serviceId) }   : {}),
      ...(productId   ? { productId:   Number(productId) }   : {}),
      ...(contentType ? { contentType }                       : {}),
      ...(visibility  ? { visibility }                        : {}),
      ...searchWhere,
      ...tagFilter,
    };

    const [contents, total] = await Promise.all([
      prisma.galleryContent.findMany({
        where,
        skip,
        take:    Number(limit),
        orderBy: { [sortBy]: sortDir },
        include: {
          service: true,
          product: true,
          tags:    { include: { tag: true } },
        },
      }),
      prisma.galleryContent.count({ where }),
    ]);

    res.json({
      contents,
      pagination: {
        total,
        page:  Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/tags/popular", optionalAuth, async (req, res) => {
  try {
    const { limit = 20, search } = req.query;
    const where = search
      ? { name: { contains: search.trim() }, usageCount: { gt: 0 } }
      : { usageCount: { gt: 0 } };

    const tags = await prisma.tag.findMany({
      where,
      orderBy: { usageCount: "desc" },
      take:    Number(limit),
    });
    res.json({ tags });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post(
  "/",
  authenticate,
  requireAdmin,
  upload.single("file"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        contentType,
        externalUrl,
        visibility,
        credits,
        contentDate,
        serviceId,
        productId,
        sortOrder,
        tagIds,
      } = req.body;

      const fileFields = await handleFileUpload(req.file);

      const content = await prisma.galleryContent.create({
        data: {
          title,
          description,
          contentType,
          fileUrl:      fileFields.fileUrl      ?? null,
          externalUrl:  externalUrl             || null,
          thumbnailUrl: fileFields.thumbnailUrl ?? null,
          fileName:     fileFields.fileName     ?? null,
          fileSize:     fileFields.fileSize     ?? null,
          mimeType:     fileFields.mimeType     ?? null,
          visibility:   visibility              || "PUBLIC",
          credits:      credits                 || null,
          contentDate:  contentDate ? new Date(contentDate) : null,
          serviceId:    serviceId   ? Number(serviceId)     : null,
          productId:    productId   ? Number(productId)     : null,
          sortOrder:    Number(sortOrder) || 0,
          uploadedById: req.user.id,
        },
      });

      const parsedTagIds = tagIds ? JSON.parse(tagIds) : [];
      if (parsedTagIds.length > 0) {
        await prisma.galleryContentTag.createMany({
          data: parsedTagIds.map((tagId) => ({
            contentId: content.id,
            tagId:     Number(tagId),
          })),
        });
        await prisma.tag.updateMany({
          where: { id: { in: parsedTagIds.map(Number) } },
          data:  { usageCount: { increment: 1 } },
        });
      }

      const full = await prisma.galleryContent.findUnique({
        where:   { id: content.id },
        include: { service: true, product: true, tags: { include: { tag: true } } },
      });

      res.json({ message: "Content uploaded", content: full });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  },
);


router.put(
  "/:id",
  authenticate,
  requireAdmin,
  upload.single("file"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const {
        title,
        description,
        contentType,
        externalUrl,
        visibility,
        credits,
        contentDate,
        serviceId,
        productId,
        sortOrder,
        tagIds,
        isActive,
      } = req.body;

      const existing = await prisma.galleryContent.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ error: "Not found" });

      const data = {};
      if (title       !== undefined) data.title       = title;
      if (description !== undefined) data.description = description;
      if (contentType !== undefined) data.contentType = contentType;
      if (externalUrl !== undefined) data.externalUrl = externalUrl || null;
      if (visibility  !== undefined) data.visibility  = visibility;
      if (credits     !== undefined) data.credits     = credits || null;
      if (contentDate !== undefined)
        data.contentDate = contentDate ? new Date(contentDate) : null;
      if (serviceId !== undefined) data.serviceId = serviceId ? Number(serviceId) : null;
      if (productId !== undefined) data.productId = productId ? Number(productId) : null;
      if (sortOrder !== undefined) data.sortOrder = Number(sortOrder);
      if (isActive  !== undefined) data.isActive  = isActive === "true" || isActive === true;

      if (req.file) {
        if (existing.fileUrl) {
          await deleteFromStorage(existing.fileUrl);
        }
        const fileFields = await handleFileUpload(req.file);
        data.fileUrl      = fileFields.fileUrl;
        data.thumbnailUrl = fileFields.thumbnailUrl ?? null;
        data.fileName     = fileFields.fileName;
        data.fileSize     = fileFields.fileSize;
        data.mimeType     = fileFields.mimeType;
      }

      await prisma.galleryContent.update({ where: { id }, data });

      if (tagIds !== undefined) {
        const parsedTagIds = JSON.parse(tagIds).map(Number);
        const oldTags      = await prisma.galleryContentTag.findMany({ where: { contentId: id } });
        const oldTagIds    = oldTags.map((t) => t.tagId);
        const toRemove     = oldTagIds.filter((t) => !parsedTagIds.includes(t));
        const toAdd        = parsedTagIds.filter((t) => !oldTagIds.includes(t));

        if (toRemove.length) {
          await prisma.galleryContentTag.deleteMany({
            where: { contentId: id, tagId: { in: toRemove } },
          });
          await prisma.tag.updateMany({
            where: { id: { in: toRemove } },
            data:  { usageCount: { decrement: 1 } },
          });
        }
        if (toAdd.length) {
          await prisma.galleryContentTag.createMany({
            data: toAdd.map((tagId) => ({ contentId: id, tagId })),
          });
          await prisma.tag.updateMany({
            where: { id: { in: toAdd } },
            data:  { usageCount: { increment: 1 } },
          });
        }
      }

      const full = await prisma.galleryContent.findUnique({
        where:   { id },
        include: { service: true, product: true, tags: { include: { tag: true } } },
      });

      res.json({ message: "Content updated", content: full });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  },
);


router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id      = Number(req.params.id);
    const content = await prisma.galleryContent.findUnique({ where: { id } });
    if (!content) return res.status(404).json({ error: "Not found" });

    if (content.fileUrl) {
      await deleteFromStorage(content.fileUrl);
    }

    await prisma.galleryContent.delete({ where: { id } });
    res.json({ message: "Content deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/:id/view", async (req, res) => {
  try {
    await prisma.galleryContent.update({
      where: { id: Number(req.params.id) },
      data:  { viewCount: { increment: 1 } },
    });
    res.json({ ok: true });
  } catch {
    res.json({ ok: false });
  }
});

export default router;