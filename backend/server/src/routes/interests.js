import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();

router.get("/", authenticate, async (req, res) => {
  try {
    const interests = await prisma.userInterest.findMany({
      where: { userId: req.user.id },
      include: {
        service: { select: { id: true, name: true, icon: true, slug: true } },
        product: { select: { id: true, name: true, icon: true, slug: true } },
      },
    });
    res.json({
      interests,
      hasOnboarded: interests.length > 0,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.put("/", authenticate, async (req, res) => {
  try {
    const { serviceIds = [], productIds = [] } = req.body;

    if (!Array.isArray(serviceIds) || !Array.isArray(productIds)) {
      return res.status(400).json({ error: "serviceIds and productIds must be arrays" });
    }
    if (serviceIds.length === 0 && productIds.length === 0) {
      return res.status(400).json({ error: "Select at least one interest" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.userInterest.deleteMany({ where: { userId: req.user.id } });

      const rows = [
        ...serviceIds.map(id => ({ userId: req.user.id, serviceId: Number(id), productId: null })),
        ...productIds.map(id => ({ userId: req.user.id, serviceId: null, productId: Number(id) })),
      ];

      if (rows.length) {
        await tx.userInterest.createMany({ data: rows, skipDuplicates: true });
      }
    });

    const interests = await prisma.userInterest.findMany({
      where: { userId: req.user.id },
      include: {
        service: { select: { id: true, name: true, icon: true, slug: true } },
        product: { select: { id: true, name: true, icon: true, slug: true } },
      },
    });

    res.json({ message: "Interests saved", interests });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;