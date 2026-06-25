
import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { uniqueSlug } from "../utils/slug.js";

const router = Router();
const prisma = new PrismaClient();

router.get("/", async (req, res) => {
  try {
    const { search, limit } = req.query;
    const where = search
      ? { name: { contains: search.trim() } }
      : {};
    const tags = await prisma.tag.findMany({
      where,
      orderBy: { usageCount: "desc" },
      ...(limit ? { take: Number(limit) } : {}),
    });
    res.json({ tags });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/search", async (req, res) => {
  try {
    const { q = "", limit = 10 } = req.query;
    const tags = await prisma.tag.findMany({
      where: q.trim() ? { name: { contains: q.trim() } } : {},
      orderBy: { usageCount: "desc" },
      take: Number(limit),
    });
    res.json({ tags });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, color } = req.body;
    const slug = await uniqueSlug("tag", name);
    const tag = await prisma.tag.create({ data: { name: name.trim(), slug, color } });
    res.json({ message: "Tag created", tag });
  } catch (e) {
    if (e.code === "P2002") return res.status(409).json({ error: "Tag already exists" });
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.tag.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Tag deleted" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;