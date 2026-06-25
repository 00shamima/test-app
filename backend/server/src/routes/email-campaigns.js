import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();


router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, subject, content, type, recipientFilters } = req.body;

    if (!name || !subject || !content) {
      return res.status(400).json({ error: "Name, subject, and content are required" });
    }

    const campaign = await prisma.emailCampaign.create({
      data: {
        name,
        subject,
        content,
        type: type || "PROMOTIONAL",
        status: "DRAFT",
        createdById: req.user.id
      }
    });

    res.json({ ok: true, campaignId: campaign.id, campaign });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.get("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, type, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const campaigns = await prisma.emailCampaign.findMany({
      where,
      include: {
        createdBy: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: "desc" },
      take: Number(limit),
      skip: Number(offset)
    });

    const total = await prisma.emailCampaign.count({ where });

    res.json({ campaigns, total, limit: Number(limit), offset: Number(offset) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/:campaignId", authenticate, requireAdmin, async (req, res) => {
  try {
    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(req.params.campaignId) },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        engagements: { include: { user: { select: { id: true, email: true, name: true } } } }
      }
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    res.json(campaign);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put("/:campaignId", authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, subject, content, type } = req.body;

    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(req.params.campaignId) }
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    if (campaign.status !== "DRAFT") {
      return res.status(400).json({ error: "Can only edit DRAFT campaigns" });
    }

    const updated = await prisma.emailCampaign.update({
      where: { id: Number(req.params.campaignId) },
      data: {
        ...(name && { name }),
        ...(subject && { subject }),
        ...(content && { content }),
        ...(type && { type })
      }
    });

    res.json({ ok: true, campaign: updated });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.post("/:campaignId/send", authenticate, requireAdmin, async (req, res) => {
  try {
    const { recipientIds, scheduleFor } = req.body;

    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(req.params.campaignId) }
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    if (!recipientIds || !Array.isArray(recipientIds) || recipientIds.length === 0) {
      return res.status(400).json({ error: "At least one recipient is required" });
    }

    const engagements = await Promise.all(
      recipientIds.map(userId =>
        prisma.emailEngagement.create({
          data: {
            campaignId: Number(req.params.campaignId),
            userId: Number(userId),
            sent: true
          }
        })
      )
    );

    const updated = await prisma.emailCampaign.update({
      where: { id: Number(req.params.campaignId) },
      data: {
        status: scheduleFor ? "SCHEDULED" : "SENT",
        sentCount: recipientIds.length,
        recipientCount: recipientIds.length,
        sentAt: scheduleFor ? null : new Date(),
        scheduledAt: scheduleFor ? new Date(scheduleFor) : null
      }
    });

    
    res.json({
      ok: true,
      campaign: updated,
      engagementCount: engagements.length
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.post("/:campaignId/schedule", authenticate, requireAdmin, async (req, res) => {
  try {
    const { scheduledAt } = req.body;

    if (!scheduledAt) {
      return res.status(400).json({ error: "scheduledAt is required" });
    }

    const scheduled = new Date(scheduledAt);
    if (scheduled <= new Date()) {
      return res.status(400).json({ error: "Scheduled time must be in the future" });
    }

    const updated = await prisma.emailCampaign.update({
      where: { id: Number(req.params.campaignId) },
      data: {
        status: "SCHEDULED",
        scheduledAt: scheduled
      }
    });

    res.json({ ok: true, campaign: updated });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.post("/:campaignId/pause", authenticate, requireAdmin, async (req, res) => {
  try {
    const updated = await prisma.emailCampaign.update({
      where: { id: Number(req.params.campaignId) },
      data: { status: "PAUSED" }
    });

    res.json({ ok: true, campaign: updated });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post("/:campaignId/resume", authenticate, requireAdmin, async (req, res) => {
  try {
    const updated = await prisma.emailCampaign.update({
      where: { id: Number(req.params.campaignId) },
      data: { status: "SENT" }
    });

    res.json({ ok: true, campaign: updated });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.delete("/:campaignId", authenticate, requireAdmin, async (req, res) => {
  try {
    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(req.params.campaignId) }
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    if (campaign.status === "SENT") {
      return res.status(400).json({ error: "Cannot delete sent campaigns" });
    }

    await prisma.emailCampaign.delete({
      where: { id: Number(req.params.campaignId) }
    });

    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.get("/recipients/filter", authenticate, requireAdmin, async (req, res) => {
  try {
    const { role, serviceId, hasInteraction, minViews = 0 } = req.query;

    const where = { isActive: true };

    if (role) {
      where.role = role;
    }

    let users = await prisma.user.findMany({
      where,
      select: { id: true, email: true, name: true, role: true },
      take: 10000 
    });

    if (serviceId) {
      const userInterests = await prisma.userInterest.findMany({
        where: { serviceId: Number(serviceId) },
        select: { userId: true }
      });
      const userIds = userInterests.map(ui => ui.userId);
      users = users.filter(u => userIds.includes(u.id));
    }

    if (hasInteraction === "true") {
      const interactingUsers = await prisma.userContentInteraction.findMany({
        select: { userId: true }
      });
      const userIds = [...new Set(interactingUsers.map(ui => ui.userId))];
      users = users.filter(u => userIds.includes(u.id));
    }

    if (minViews > 0) {
      const viewedUsers = await prisma.recentlyViewed.findMany({
        select: { userId: true }
      });
      const userViewCounts = {};
      viewedUsers.forEach(v => {
        userViewCounts[v.userId] = (userViewCounts[v.userId] || 0) + 1;
      });
      users = users.filter(u => (userViewCounts[u.id] || 0) >= Number(minViews));
    }

    res.json({
      total: users.length,
      recipients: users
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;