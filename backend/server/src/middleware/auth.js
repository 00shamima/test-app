import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const ROLE_HIERARCHY = {
  PUBLIC_VISITOR: 0,
  REGISTERED_USER: 1,
  EMPLOYEE_USER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export async function authenticate(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    
    const user = await prisma.user.findUnique({ where: { token } });
    if (!user || !user.isActive) return res.status(401).json({ error: "Unauthorized" });
    
    req.user = user; 
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
}

export function requireAdmin(req, res, next) {
  if (!["ADMIN", "SUPER_ADMIN"].includes(req.user?.role))
    return res.status(403).json({ error: "Forbidden" });
  next();
}

export function requireSuperAdmin(req, res, next) {
  if (req.user?.role !== "SUPER_ADMIN")
    return res.status(403).json({ error: "Forbidden" });
  next();
}

export async function optionalAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token) {
      const user = await prisma.user.findUnique({ where: { token } });
      req.user = user?.isActive ? user : null;
    } else {
      req.user = null;
    }
  } catch {
    req.user = null;
  }
  next();
}