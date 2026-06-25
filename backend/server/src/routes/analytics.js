
import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
const prisma = new PrismaClient();


router.post("/search", async (req, res) => {
  try {
    const {
      query = "",
      filters = {},          
      resultCount = 0,
      hasResults = true,
    } = req.body;

    try {
      await prisma.searchEvent.create({
        data: {
          query:       query.trim().toLowerCase().slice(0, 500),
          filters:     JSON.stringify(filters),
          resultCount: Number(resultCount),
          hasResults:  Boolean(hasResults),
          userId:      req.user?.id ?? null,
        },
      });
    } catch {
      
    }

    res.json({ ok: true });
  } catch (e) {
    res.json({ ok: false });
  }
});

router.get("/search", authenticate, requireAdmin, async (req, res) => {
  try {
    const { days = 30, limit = 50 } = req.query;
    const since = new Date(Date.now() - Number(days) * 86_400_000);

    let events = [];
    try {
      events = await prisma.searchEvent.findMany({
        where: { createdAt: { gte: since } },
        orderBy: { createdAt: "desc" },
      });
    } catch {
      return res.json({
        topQueries: [],
        noResultQueries: [],
        topFilters: {},
        totalSearches: 0,
        searchesWithResults: 0,
        searchesWithoutResults: 0,
      });
    }

    const queryCounts = {};
    const noResultMap = {};
    const filterCounts = {
      contentType: {},
      serviceId:   {},
      visibility:  {},
      tagIds:      {},
    };

    for (const ev of events) {
      const q = ev.query?.trim();
      if (q) {
        if (!queryCounts[q]) queryCounts[q] = { query: q, count: 0, totalResults: 0, zeroResultCount: 0 };
        queryCounts[q].count++;
        queryCounts[q].totalResults += ev.resultCount ?? 0;
        if (!ev.hasResults) queryCounts[q].zeroResultCount++;
      }

      if (!ev.hasResults && q) {
        noResultMap[q] = (noResultMap[q] || 0) + 1;
      }

      let filters = {};
      try { filters = JSON.parse(ev.filters || "{}"); } catch {}
      if (filters.contentType) filterCounts.contentType[filters.contentType] = (filterCounts.contentType[filters.contentType] || 0) + 1;
      if (filters.serviceId)   filterCounts.serviceId[filters.serviceId]     = (filterCounts.serviceId[filters.serviceId]     || 0) + 1;
      if (filters.visibility)  filterCounts.visibility[filters.visibility]   = (filterCounts.visibility[filters.visibility]   || 0) + 1;
      if (Array.isArray(filters.tagIds)) {
        for (const tid of filters.tagIds) {
          filterCounts.tagIds[tid] = (filterCounts.tagIds[tid] || 0) + 1;
        }
      }
    }

    const topQueries = Object.values(queryCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, Number(limit))
      .map(q => ({
        ...q,
        avgResults: q.count ? +(q.totalResults / q.count).toFixed(1) : 0,
      }));

    const noResultQueries = Object.entries(noResultMap)
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, Number(limit));

    const tagIdNums = Object.keys(filterCounts.tagIds).map(Number).filter(Boolean);
    let tagNames = {};
    if (tagIdNums.length) {
      const tags = await prisma.tag.findMany({ where: { id: { in: tagIdNums } }, select: { id: true, name: true } });
      tagNames = Object.fromEntries(tags.map(t => [t.id, t.name]));
    }

    const topFilters = {
      contentType: Object.entries(filterCounts.contentType).map(([k, v]) => ({ label: k, count: v })).sort((a,b)=>b.count-a.count),
      serviceId:   Object.entries(filterCounts.serviceId).map(([k, v]) => ({ label: `Service #${k}`, count: v })).sort((a,b)=>b.count-a.count),
      visibility:  Object.entries(filterCounts.visibility).map(([k, v]) => ({ label: k, count: v })).sort((a,b)=>b.count-a.count),
      tags:        Object.entries(filterCounts.tagIds).map(([k, v]) => ({ label: tagNames[Number(k)] || `Tag #${k}`, count: v })).sort((a,b)=>b.count-a.count),
    };

    const totalSearches           = events.length;
    const searchesWithResults     = events.filter(e => e.hasResults).length;
    const searchesWithoutResults  = events.filter(e => !e.hasResults).length;

    res.json({ topQueries, noResultQueries, topFilters, totalSearches, searchesWithResults, searchesWithoutResults });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;