import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin, requireSuperAdmin } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();

router.get("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
    res.json({ users });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/by-domain", authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
    const domainMap = {};
    for (const u of users) {
      const domain = u.email.split("@")[1] || "unknown";
      if (!domainMap[domain]) domainMap[domain] = [];
      domainMap[domain].push(u);
    }
    const domains = Object.entries(domainMap).map(([domain, domainUsers]) => ({
      domain,
      count: domainUsers.length,
      users: domainUsers,
    }));
    res.json({ domains, totalUsers: users.length, totalDomains: domains.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id/role", authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ["ADMIN", "EMPLOYEE_USER", "REGISTERED_USER"];
    if (!validRoles.includes(role))
      return res.status(400).json({ error: "Invalid role" });
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { role },
    });
    res.json({ message: "Role updated", user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id/toggle-active", authenticate, requireAdmin, async (req, res) => {
  try {
    const existing = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!existing) return res.status(404).json({ error: "User not found" });
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { isActive: !existing.isActive },
    });
    res.json({
      message: `User ${user.isActive ? "activated" : "deactivated"}`,
      user,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;