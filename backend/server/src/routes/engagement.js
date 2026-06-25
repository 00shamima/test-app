import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();


async function getOrCreateInteraction(userId, contentId) {
  let interaction = await prisma.userContentInteraction.findUnique({
    where: { userId_contentId: { userId, contentId } },
  });
  if (!interaction) {
    interaction = await prisma.userContentInteraction.create({
      data: { userId, contentId },
    });
  }
  return interaction;
}

router.get("/my", authenticate, async (req, res) => {
  try {
    const ids = (req.query.contentIds || "")
      .split(",")
      .map(Number)
      .filter(Boolean);

    if (!ids.length) return res.json({ interactions: [] });

    const interactions = await prisma.userContentInteraction.findMany({
      where: { userId: req.user.id, contentId: { in: ids } },
    });
    res.json({ interactions });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/stats", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const [viewCount, likeCount, favoriteCount, ratingCount] = await Promise.all([
      prisma.recentlyViewed.count({ where: { userId } }),
      prisma.userContentInteraction.count({ where: { userId, liked: true } }),
      prisma.userContentInteraction.count({ where: { userId, favorited: true } }),
      prisma.userContentInteraction.count({ where: { userId, rating: { not: null } } }),
    ]);

    res.json({ viewCount, likeCount, favoriteCount, ratingCount });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/:contentId/like", authenticate, async (req, res) => {
  try {
    const contentId = Number(req.params.contentId);
    const userId    = req.user.id;

    const interaction = await getOrCreateInteraction(userId, contentId);
    const newLiked    = !interaction.liked;

    await prisma.userContentInteraction.update({
      where: { userId_contentId: { userId, contentId } },
      data:  { liked: newLiked },
    });

    await prisma.galleryContent.update({
      where: { id: contentId },
      data:  { likeCount: { increment: newLiked ? 1 : -1 } },
    });

    const content = await prisma.galleryContent.findUnique({
      where: { id: contentId },
      select: { likeCount: true },
    });

    res.json({ liked: newLiked, likeCount: content?.likeCount ?? 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/:contentId/rate", authenticate, async (req, res) => {
  try {
    const contentId = Number(req.params.contentId);
    const userId    = req.user.id;
    const rating    = Number(req.body.rating);

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be 1–5" });
    }

    const existing = await prisma.userContentInteraction.findUnique({
      where: { userId_contentId: { userId, contentId } },
    });

    const prevRating = existing?.rating ?? null;

    await prisma.userContentInteraction.upsert({
      where:  { userId_contentId: { userId, contentId } },
      create: { userId, contentId, rating },
      update: { rating },
    });

    
    if (prevRating === null) {
      await prisma.galleryContent.update({
        where: { id: contentId },
        data:  { ratingSum: { increment: rating }, ratingCount: { increment: 1 } },
      });
    } else {
      await prisma.galleryContent.update({
        where: { id: contentId },
        data:  { ratingSum: { increment: rating - prevRating } },
      });
    }

    const content = await prisma.galleryContent.findUnique({
      where: { id: contentId },
      select: { ratingSum: true, ratingCount: true },
    });

    const avg = content && content.ratingCount > 0
      ? (content.ratingSum / content.ratingCount).toFixed(1)
      : null;

    res.json({ rating, avgRating: avg ? Number(avg) : null, ratingCount: content?.ratingCount ?? 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/:contentId/favorite", authenticate, async (req, res) => {
  try {
    const contentId  = Number(req.params.contentId);
    const userId     = req.user.id;
    const interaction = await getOrCreateInteraction(userId, contentId);
    const newFav     = !interaction.favorited;

    await prisma.userContentInteraction.update({
      where: { userId_contentId: { userId, contentId } },
      data:  { favorited: newFav },
    });

    res.json({ favorited: newFav });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/favorites", authenticate, async (req, res) => {
  try {
    const interactions = await prisma.userContentInteraction.findMany({
      where: { userId: req.user.id, favorited: true },
      include: {
        content: {
          include: { service: true, product: true, tags: { include: { tag: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
    const contents = interactions
      .map((i) => i.content)
      .filter((c) => c.isActive);
    res.json({ contents });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/:contentId/view", authenticate, async (req, res) => {
  try {
    const contentId = Number(req.params.contentId);
    const userId    = req.user.id;

    await prisma.recentlyViewed.upsert({
      where:  { userId_contentId: { userId, contentId } },
      create: { userId, contentId },
      update: { viewedAt: new Date() },
    });

    await prisma.galleryContent.update({
      where: { id: contentId },
      data:  { viewCount: { increment: 1 } },
    });

    res.json({ ok: true });
  } catch (e) {
    res.json({ ok: false });
  }
});

router.get("/recently-viewed", authenticate, async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const rows  = await prisma.recentlyViewed.findMany({
      where:   { userId: req.user.id },
      orderBy: { viewedAt: "desc" },
      take:    limit,
      include: {
        content: {
          include: { service: true, product: true, tags: { include: { tag: true } } },
        },
      },
    });
    const contents = rows.map((r) => ({ ...r.content, viewedAt: r.viewedAt })).filter((c) => c.isActive);
    res.json({ contents });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.delete("/history/:contentId", authenticate, async (req, res) => {
  try {
    const contentId = Number(req.params.contentId);
    const userId    = req.user.id;

    await prisma.recentlyViewed.delete({
      where: { userId_contentId: { userId, contentId } },
    });

    res.json({ message: "Item removed from history" });
  } catch (e) {
    if (e.code === "P2025") {
      return res.json({ message: "Item removed from history" });
    }
    res.status(500).json({ error: e.message });
  }
});


router.delete("/history", authenticate, async (req, res) => {
  try {
    await prisma.recentlyViewed.deleteMany({ where: { userId: req.user.id } });
    res.json({ message: "Browsing history cleared" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/interactions", authenticate, async (req, res) => {
  try {
    const interactions = await prisma.userContentInteraction.findMany({
      where: { userId: req.user.id },
    });

    for (const i of interactions) {
      const updates = {};
      if (i.liked) updates.likeCount = { decrement: 1 };
      if (i.rating !== null) {
        updates.ratingSum   = { decrement: i.rating };
        updates.ratingCount = { decrement: 1 };
      }
      if (Object.keys(updates).length) {
        await prisma.galleryContent.update({
          where: { id: i.contentId },
          data:  updates,
        });
      }
    }

    await prisma.userContentInteraction.deleteMany({ where: { userId: req.user.id } });
    res.json({ message: "All interactions cleared" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.delete("/forget-me", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    await prisma.$transaction([
      prisma.recentlyViewed.deleteMany({ where: { userId } }),
      prisma.userContentInteraction.deleteMany({ where: { userId } }),
    ]);
    res.json({ message: "All your personal data has been cleared" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/delete-account", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    await prisma.user.delete({ where: { id: userId } });
    res.json({ message: "Account permanently deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;