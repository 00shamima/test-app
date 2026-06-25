import express from "express";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth.js"; 

const router = express.Router();
const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const token = crypto.randomBytes(32).toString("hex");

    const user = await prisma.user.upsert({
      where: { googleId: payload.sub },
      update: { 
        name: payload.name, 
        avatar: payload.picture, 
        token, 
        lastLoginAt: new Date() 
      },
      create: {
        googleId: payload.sub, 
        email: payload.email, 
        name: payload.name,
        avatar: payload.picture, 
        token, 
        lastLoginAt: new Date(),
      },
    });

    res.json({ 
      token, 
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, role: user.role } 
    });
  } catch (e) {
    res.status(401).json({ error: "Invalid credential" });
  }
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const u = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!u) return res.status(404).json({ error: "User not found" });
    
    res.json({ user: { id: u.id, name: u.name, email: u.email, avatar: u.avatar, role: u.role } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/logout", authenticate, async (req, res) => {
  try {
    await prisma.user.update({ 
      where: { id: req.user.id }, 
      data: { token: crypto.randomBytes(32).toString("hex") } 
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;