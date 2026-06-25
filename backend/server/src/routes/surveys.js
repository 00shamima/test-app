import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();

const VALID_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"];

const SURVEY_INCLUDE = {
  results:  { orderBy: { sortOrder: "asc" } },
  service:  { select: { id: true, name: true, icon: true, slug: true } },
  product:  { select: { id: true, name: true, icon: true, slug: true } },
  _count:   { select: { results: true } },
};

router.get("/", optionalAuth, async (req, res) => {
  try {
    const { serviceId, productId, limit = 10 } = req.query;

    const where = {
      status: "PUBLISHED",
      ...(serviceId ? { serviceId: Number(serviceId) } : {}),
      ...(productId ? { productId: Number(productId) } : {}),
    };

    const surveys = await prisma.survey.findMany({
      where,
      take: Number(limit),
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      include: SURVEY_INCLUDE,
    });

    res.json({ surveys });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/admin", authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = status && VALID_STATUSES.includes(status) ? { status } : {};

    const [surveys, total] = await Promise.all([
      prisma.survey.findMany({
        where, skip, take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: SURVEY_INCLUDE,
      }),
      prisma.survey.count({ where }),
    ]);

    res.json({
      surveys,
      pagination: {
        total, page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/results/:resultId", authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await prisma.surveyResult.findUnique({ where: { id: Number(req.params.resultId) } });
    if (!result) return res.status(404).json({ error: "Not found" });
    res.json({ result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const survey = await prisma.survey.findUnique({
      where:   { id: Number(req.params.id) },
      include: SURVEY_INCLUDE,
    });
    if (!survey) return res.status(404).json({ error: "Survey not found" });
    res.json({ survey });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, description, status = "DRAFT", serviceId, productId, sortOrder = 0 } = req.body;

    if (!title?.trim()) return res.status(400).json({ error: "Title is required" });

    const data = {
      title:       title.trim(),
      description: description?.trim() || null,
      status,
      sortOrder:   Number(sortOrder),
      serviceId:   serviceId ? Number(serviceId) : null,
      productId:   productId ? Number(productId) : null,
    };

    if (status === "PUBLISHED") data.publishedAt = new Date();

    const survey = await prisma.survey.create({
      data,
      include: SURVEY_INCLUDE,
    });

    res.status(201).json({ message: "Survey created", survey });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, status, serviceId, productId, sortOrder } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const existing = await prisma.survey.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Survey not found" });

    const data = {};
    if (title       !== undefined) data.title       = title.trim();
    if (description !== undefined) data.description = description?.trim() || null;
    if (serviceId   !== undefined) data.serviceId   = serviceId ? Number(serviceId) : null;
    if (productId   !== undefined) data.productId   = productId ? Number(productId) : null;
    if (sortOrder   !== undefined) data.sortOrder   = Number(sortOrder);

    if (status !== undefined) {
      data.status = status;
      if (status === "PUBLISHED" && !existing.publishedAt) data.publishedAt = new Date();
      if (status === "CLOSED"    && !existing.closedAt)    data.closedAt    = new Date();
    }

    const survey = await prisma.survey.update({
      where: { id }, data, include: SURVEY_INCLUDE,
    });

    res.json({ message: "Survey updated", survey });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.survey.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Survey deleted" });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

router.post("/:id/results", authenticate, requireAdmin, async (req, res) => {
  try {
    const surveyId = Number(req.params.id);
    const { question, chartType = "bar", data, sortOrder = 0 } = req.body;

    if (!question?.trim()) return res.status(400).json({ error: "Question is required" });
    if (data === undefined || data === null) return res.status(400).json({ error: "Data is required" });

    try {
      JSON.parse(typeof data === "string" ? data : JSON.stringify(data));
    } catch {
      return res.status(400).json({ error: "Data must be valid JSON" });
    }

    const result = await prisma.surveyResult.create({
      data: {
        surveyId,
        question:  question.trim(),
        chartType,
        data:      typeof data === "string" ? data : JSON.stringify(data),
        sortOrder: Number(sortOrder),
      },
    });

    res.status(201).json({ message: "Result added", result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/results/:resultId", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.resultId);
    const { question, chartType, data, sortOrder } = req.body;

    const updateData = {};
    if (question  !== undefined) updateData.question  = question.trim();
    if (chartType !== undefined) updateData.chartType = chartType;
    if (sortOrder !== undefined) updateData.sortOrder = Number(sortOrder);
    if (data      !== undefined) {
      updateData.data = typeof data === "string" ? data : JSON.stringify(data);
    }

    const result = await prisma.surveyResult.update({ where: { id }, data: updateData });
    res.json({ message: "Result updated", result });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

router.delete("/results/:resultId", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.surveyResult.delete({ where: { id: Number(req.params.resultId) } });
    res.json({ message: "Result deleted" });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

router.post("/:id/publish-to-gallery", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { visibility = "PUBLIC" } = req.body;

    const survey = await prisma.survey.findUnique({
      where: { id }, include: { results: true, service: true, product: true },
    });
    if (!survey) return res.status(404).json({ error: "Survey not found" });
    if (!survey.results.length) return res.status(400).json({ error: "No results to publish yet" });

    const summaryLines = [
      `📊 ${survey.title}`,
      `${survey.results.length} question${survey.results.length !== 1 ? "s" : ""} covered.`,
      "",
    ];

    survey.results.forEach(r => {
      try {
        const items = JSON.parse(r.data);
        if (r.chartType === "number") {
          summaryLines.push(`• ${r.question}: ${items.map(i => `${i.label} — ${i.value}`).join(", ")}`);
        } else {
          const topItem = [...items].sort((a, b) => Number(b.value) - Number(a.value))[0];
          if (topItem) summaryLines.push(`• ${r.question}: Top — "${topItem.label}" at ${topItem.value}%`);
        }
      } catch { /* skip malformed data */ }
    });

    const title       = `Survey Results: ${survey.title}`;
    const description = summaryLines.join("\n");

    const galleryContent = await prisma.galleryContent.create({
      data: {
        title,
        description,
        contentType:  "EXTERNAL_LINK",
        externalUrl:  `${process.env.CLIENT_URL || "http://localhost:5173"}/surveys/${survey.id}`,
        visibility,
        serviceId:    survey.serviceId ?? null,
        productId:    survey.productId ?? null,
        uploadedById: req.user.id,
        sortOrder:    0,
      },
      include: { service: true, product: true, tags: { include: { tag: true } } },
    });

    res.json({ message: "Published to gallery", galleryContent });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;