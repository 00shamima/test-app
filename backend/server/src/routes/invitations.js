import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { sendInvitationEmail } from "../lib/mailer.js";

const router = Router();
const prisma = new PrismaClient();

const VALID_STATUSES = ["PENDING", "SENT", "FAILED", "ACCEPTED"];

// ── Admin: list invitations ─────────────────────────────────────────────
router.get("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = status && VALID_STATUSES.includes(status) ? { status } : {};

    const [invitations, total] = await Promise.all([
      prisma.invitation.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: { invitedBy: { select: { id: true, name: true, email: true } } },
      }),
      prisma.invitation.count({ where }),
    ]);

    res.json({
      invitations,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (e) {
    console.error("[invitations:list]", e);
    res.status(500).json({ error: e.message, invitations: [], pagination: { total: 0, page: 1, pages: 1, limit: 20 } });
  }
});


router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { email, name, customMessage, serviceIds = [], productIds = [] } = req.body;

    if (!email?.trim()) return res.status(400).json({ error: "Email is required" });

    const token = crypto.randomBytes(24).toString("hex");
    const interestData = JSON.stringify({ serviceIds, productIds });

    const invitation = await prisma.invitation.create({
      data: {
        email: email.trim().toLowerCase(),
        name: name || null,
        token,
        interestData,
        customMessage: customMessage || null,
        invitedById: req.user.id,
        status: "PENDING",
      },
    });

    let interestLabels = [];
    if (serviceIds.length || productIds.length) {
      const [services, products] = await Promise.all([
        serviceIds.length
          ? prisma.service.findMany({ where: { id: { in: serviceIds.map(Number) } }, select: { name: true } })
          : [],
        productIds.length
          ? prisma.product.findMany({ where: { id: { in: productIds.map(Number) } }, select: { name: true } })
          : [],
      ]);
      interestLabels = [...services.map(s => s.name), ...products.map(p => p.name)];
    }

    try {
      await sendInvitationEmail({
        to: invitation.email,
        name: invitation.name,
        token: invitation.token,
        customMessage: invitation.customMessage,
        interestLabels,
      });
      const updated = await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "SENT", sentAt: new Date() },
      });
      return res.status(201).json({ message: "Invitation sent", invitation: updated });
    } catch (mailErr) {
      const failed = await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "FAILED", failReason: mailErr.message },
      });
      return res.status(201).json({
        message: "Invitation created but email failed to send",
        invitation: failed,
      });
    }
  } catch (e) {
    console.error("[invitations:create]", e);
    if (e.code === "P2002") return res.status(409).json({ error: "Token collision, please retry" });
    res.status(500).json({ error: e.message });
  }
});

router.post("/:id/resend", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const invitation = await prisma.invitation.findUnique({ where: { id } });
    if (!invitation) return res.status(404).json({ error: "Invitation not found" });
    if (invitation.status === "ACCEPTED") {
      return res.status(400).json({ error: "Invitation already accepted" });
    }

    let interestLabels = [];
    try {
      const parsed = JSON.parse(invitation.interestData || "{}");
      const [services, products] = await Promise.all([
        parsed.serviceIds?.length
          ? prisma.service.findMany({ where: { id: { in: parsed.serviceIds.map(Number) } }, select: { name: true } })
          : [],
        parsed.productIds?.length
          ? prisma.product.findMany({ where: { id: { in: parsed.productIds.map(Number) } }, select: { name: true } })
          : [],
      ]);
      interestLabels = [...services.map(s => s.name), ...products.map(p => p.name)];
    } catch {}

    try {
      await sendInvitationEmail({
        to: invitation.email,
        name: invitation.name,
        token: invitation.token,
        customMessage: invitation.customMessage,
        interestLabels,
      });
      const updated = await prisma.invitation.update({
        where: { id },
        data: { status: "SENT", sentAt: new Date(), failReason: null },
      });
      return res.json({ message: "Invitation resent", invitation: updated });
    } catch (mailErr) {
      const failed = await prisma.invitation.update({
        where: { id },
        data: { status: "FAILED", failReason: mailErr.message },
      });
      return res.status(502).json({ error: "Resend failed", invitation: failed });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.invitation.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Invitation deleted" });
  } catch (e) {
    if (e.code === "P2025") return res.status(404).json({ error: "Invitation not found" });
    res.status(500).json({ error: e.message });
  }
});

router.get("/by-token/:token", async (req, res) => {
  try {
    const invitation = await prisma.invitation.findUnique({ where: { token: req.params.token } });
    if (!invitation) return res.status(404).json({ error: "Invitation not found" });

    let interests = { serviceIds: [], productIds: [] };
    try { interests = { ...interests, ...JSON.parse(invitation.interestData || "{}") }; } catch {}

    res.json({
      email: invitation.email,
      name: invitation.name,
      status: invitation.status,
      interests,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/by-token/:token/accept", authenticate, async (req, res) => {
  try {
    const invitation = await prisma.invitation.findUnique({ where: { token: req.params.token } });
    if (!invitation) return res.status(404).json({ error: "Invitation not found" });

    if (invitation.email !== req.user.email.toLowerCase()) {
      return res.status(403).json({ error: "This invitation was sent to a different email address" });
    }

    const updated = await prisma.invitation.update({
      where: { token: req.params.token },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });

    try {
      const parsed = JSON.parse(invitation.interestData || "{}");
      const rows = [
        ...(parsed.serviceIds || []).map(id => ({ userId: req.user.id, serviceId: Number(id), productId: null })),
        ...(parsed.productIds || []).map(id => ({ userId: req.user.id, serviceId: null, productId: Number(id) })),
      ];
      if (rows.length) {
        await prisma.userInterest.createMany({ data: rows, skipDuplicates: true });
      }
    } catch {}

    res.json({ message: "Invitation accepted", invitation: updated });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;