import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin, optionalAuth } from "../middleware/auth.js";
import { sendInquiryConfirmation } from "../lib/mailer.js";

const router = Router();
const prisma = new PrismaClient();

const VALID_TYPES   = ["INTERNSHIP", "SERVICE", "GENERAL"];
const VALID_STATUSES = ["NEW", "REVIEWED", "CONTACTED", "CLOSED"];

router.post("/", optionalAuth, async (req, res) => {
  try {
    const {
      type = "GENERAL",
      name,
      email,
      phone,
      education,
      resumeUrl,
      serviceId,
      budgetRange,
      message,
    } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ error: "Name and email are required" });
    }
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: "Invalid inquiry type" });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        type,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || null,
        education: type === "INTERNSHIP" ? education || null : null,
        resumeUrl: type === "INTERNSHIP" ? resumeUrl || null : null,
        serviceId: type === "SERVICE" && serviceId ? Number(serviceId) : null,
        budgetRange: type === "SERVICE" ? budgetRange || null : null,
        message: message || null,
        userId: req.user?.id ?? null,
      },
    });

    try {
      await sendInquiryConfirmation({ to: inquiry.email, name: inquiry.name, type: inquiry.type });
    } catch (mailErr) {
      console.error("Inquiry confirmation email failed:", mailErr.message);
    }

    res.status(201).json({ message: "Inquiry submitted", inquiry });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { type, status, search, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {
      ...(type && VALID_TYPES.includes(type) ? { type } : {}),
      ...(status && VALID_STATUSES.includes(status) ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search.trim() } },
              { email: { contains: search.trim() } },
              { message: { contains: search.trim() } },
            ],
          }
        : {}),
    };

    const [inquiries, total, statusCounts] = await Promise.all([
      prisma.inquiry.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: { service: { select: { id: true, name: true, icon: true } } },
      }),
      prisma.inquiry.count({ where }),
      prisma.inquiry.groupBy({ by: ["status"], _count: true }),
    ]);

    const counts = Object.fromEntries(VALID_STATUSES.map(s => [s, 0]));
    statusCounts.forEach(c => { counts[c.status] = c._count; });

    res.json({
      inquiries,
      counts,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, adminNotes } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const data = {};
    if (status !== undefined) data.status = status;
    if (adminNotes !== undefined) data.adminNotes = adminNotes;

    const inquiry = await prisma.inquiry.update({ where: { id }, data });
    res.json({ message: "Inquiry updated", inquiry });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Inquiry not found" });
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.inquiry.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Inquiry deleted" });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Inquiry not found" });
    res.status(500).json({ error: e.message });
  }
});

export default router;