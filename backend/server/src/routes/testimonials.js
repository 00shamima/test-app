import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();

const VALID_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

const INCLUDE = {
  service: { select: { id: true, name: true, icon: true, slug: true } },
  product: { select: { id: true, name: true, icon: true, slug: true } },
};

router.get("/", optionalAuth, async (req, res) => {
  try {
    const { serviceId, productId, featured, limit = 20, serviceSlug, productSlug } = req.query;

    const where = { status: "APPROVED" };

    if (serviceId) where.serviceId = Number(serviceId);
    if (productId) where.productId = Number(productId);
    if (featured === "true") where.featured = true;

    if (serviceSlug && !serviceId) {
      const svc = await prisma.service.findUnique({ where: { slug: serviceSlug }, select: { id: true } });
      if (svc) where.serviceId = svc.id;
    }
    if (productSlug && !productId) {
      const prd = await prisma.product.findUnique({ where: { slug: productSlug }, select: { id: true } });
      if (prd) where.productId = prd.id;
    }

    const testimonials = await prisma.testimonial.findMany({
      where,
      take: Number(limit),
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      include: INCLUDE,
    });

    res.json({ testimonials });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/submit", optionalAuth, async (req, res) => {
  try {
    const { authorName, authorTitle, content, rating, serviceId, productId } = req.body;

    if (!authorName?.trim() || !content?.trim()) {
      return res.status(400).json({ error: "Name and content are required" });
    }
    if (rating && (Number(rating) < 1 || Number(rating) > 5)) {
      return res.status(400).json({ error: "Rating must be 1–5" });
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        authorName:  authorName.trim(),
        authorTitle: authorTitle?.trim() || null,
        content:     content.trim(),
        rating:      rating ? Number(rating) : null,
        serviceId:   serviceId ? Number(serviceId) : null,
        productId:   productId ? Number(productId) : null,
        status:      "PENDING",
      },
    });

    res.status(201).json({ message: "Testimonial submitted for review", testimonial });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/admin", authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, serviceId, productId, search, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {
      ...(status && VALID_STATUSES.includes(status) ? { status } : {}),
      ...(serviceId ? { serviceId: Number(serviceId) } : {}),
      ...(productId ? { productId: Number(productId) } : {}),
      ...(search
        ? {
            OR: [
              { authorName:  { contains: search.trim() } },
              { authorTitle: { contains: search.trim() } },
              { content:     { contains: search.trim() } },
            ],
          }
        : {}),
    };

    const [testimonials, total, statusCounts] = await Promise.all([
      prisma.testimonial.findMany({
        where, skip, take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: INCLUDE,
      }),
      prisma.testimonial.count({ where }),
      prisma.testimonial.groupBy({ by: ["status"], _count: { status: true } }),
    ]);

    const counts = Object.fromEntries(VALID_STATUSES.map(s => [s, 0]));
    statusCounts.forEach(c => { counts[c.status] = c._count.status; });

    res.json({
      testimonials,
      counts,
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

router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      authorName, authorTitle, authorAvatar,
      content, rating, status = "APPROVED",
      featured = false, sortOrder = 0,
      serviceId, productId,
    } = req.body;

    if (!authorName?.trim() || !content?.trim()) {
      return res.status(400).json({ error: "Name and content are required" });
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        authorName:   authorName.trim(),
        authorTitle:  authorTitle?.trim()  || null,
        authorAvatar: authorAvatar?.trim() || null,
        content:      content.trim(),
        rating:       rating ? Number(rating) : null,
        status,
        featured:     Boolean(featured),
        sortOrder:    Number(sortOrder),
        serviceId:    serviceId ? Number(serviceId) : null,
        productId:    productId ? Number(productId) : null,
      },
      include: INCLUDE,
    });

    res.status(201).json({ message: "Testimonial created", testimonial });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      authorName, authorTitle, authorAvatar,
      content, rating, status, featured, sortOrder,
      serviceId, productId,
    } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const data = {};
    if (authorName   !== undefined) data.authorName   = authorName.trim();
    if (authorTitle  !== undefined) data.authorTitle  = authorTitle?.trim()  || null;
    if (authorAvatar !== undefined) data.authorAvatar = authorAvatar?.trim() || null;
    if (content      !== undefined) data.content      = content.trim();
    if (rating       !== undefined) data.rating       = rating ? Number(rating) : null;
    if (status       !== undefined) data.status       = status;
    if (featured     !== undefined) data.featured     = Boolean(featured);
    if (sortOrder    !== undefined) data.sortOrder    = Number(sortOrder);
    if (serviceId    !== undefined) data.serviceId    = serviceId ? Number(serviceId) : null;
    if (productId    !== undefined) data.productId    = productId ? Number(productId) : null;

    const testimonial = await prisma.testimonial.update({
      where: { id }, data, include: INCLUDE,
    });

    res.json({ message: "Testimonial updated", testimonial });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.testimonial.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Testimonial deleted" });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Not found" });
    res.status(500).json({ error: e.message });
  }
});

export default router;