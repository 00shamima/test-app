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



router.get("/dashboard", authenticate, requireAdmin, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - Number(days) * 86_400_000);

    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: { lastLoginAt: { gte: since } }
    });

    const totalContent = await prisma.galleryContent.count({ where: { isActive: true } });
    const totalViews = await prisma.galleryContent.aggregate({
      _sum: { viewCount: true },
      where: { createdAt: { gte: since } }
    });

    const totalLikes = await prisma.userContentInteraction.count({
      where: { liked: true, createdAt: { gte: since } }
    });

    const totalConversions = await prisma.userConversion.count({
      where: { createdAt: { gte: since } }
    });

    
    const emailCampaigns = await prisma.emailCampaign.findMany({
      where: { createdAt: { gte: since } },
      select: {
        sentCount: true,
        openCount: true,
        clickCount: true,
        conversionCount: true,
        bounceCount: true
      }
    });

    const emailStats = emailCampaigns.reduce((acc, campaign) => ({
      totalSent: acc.totalSent + campaign.sentCount,
      totalOpens: acc.totalOpens + campaign.openCount,
      totalClicks: acc.totalClicks + campaign.clickCount,
      totalConversions: acc.totalConversions + campaign.conversionCount,
      totalBounces: acc.totalBounces + campaign.bounceCount
    }), { totalSent: 0, totalOpens: 0, totalClicks: 0, totalConversions: 0, totalBounces: 0 });

    const contentEngagement = await prisma.galleryContent.findMany({
      where: { createdAt: { gte: since }, isActive: true },
      select: { id: true, title: true, viewCount: true, likeCount: true },
      orderBy: { viewCount: "desc" },
      take: 10
    });

    const servicePerformance = await prisma.service.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        contents: {
          where: { createdAt: { gte: since } },
          select: { viewCount: true }
        }
      }
    });

    const serviceStats = servicePerformance.map(service => ({
      id: service.id,
      name: service.name,
      totalViews: service.contents.reduce((sum, c) => sum + c.viewCount, 0),
      contentCount: service.contents.length
    }));

    res.json({
      overview: {
        totalUsers,
        activeUsers,
        totalContent,
        totalViews: totalViews._sum.viewCount || 0,
        totalLikes,
        totalConversions
      },
      email: emailStats,
      contentEngagement,
      serviceStats
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/content", authenticate, requireAdmin, async (req, res) => {
  try {
    const { days = 30, limit = 20, contentId } = req.query;
    const since = new Date(Date.now() - Number(days) * 86_400_000);

    if (contentId) {
      const content = await prisma.galleryContent.findUnique({
        where: { id: Number(contentId) },
        include: {
          interactions: {
            where: { createdAt: { gte: since } }
          },
          recentlyViewed: {
            where: { viewedAt: { gte: since } }
          },
          conversions: {
            where: { createdAt: { gte: since } }
          }
        }
      });

      if (!content) {
        return res.status(404).json({ error: "Content not found" });
      }

      const likeCount = content.interactions.filter(i => i.liked).length;
      const ratingAvg = content.ratingCount > 0 ? (content.ratingSum / content.ratingCount).toFixed(2) : 0;

      return res.json({
        id: content.id,
        title: content.title,
        contentType: content.contentType,
        metrics: {
          views: content.recentlyViewed.length,
          likes: likeCount,
          ratings: { average: ratingAvg, count: content.ratingCount },
          conversions: content.conversions.length,
          engagementRate: content.viewCount > 0 ? ((likeCount / content.viewCount) * 100).toFixed(2) : 0
        },
        conversions: content.conversions.map(c => ({
          type: c.conversionType,
          date: c.createdAt,
          source: c.source
        }))
      });
    }

    const contentList = await prisma.galleryContent.findMany({
      where: { createdAt: { gte: since }, isActive: true },
      select: {
        id: true,
        title: true,
        contentType: true,
        viewCount: true,
        likeCount: true,
        ratingSum: true,
        ratingCount: true,
        createdAt: true,
        interactions: {
          where: { createdAt: { gte: since } }
        },
        conversions: {
          where: { createdAt: { gte: since } }
        }
      },
      orderBy: { viewCount: "desc" },
      take: Number(limit)
    });

    const contentAnalytics = contentList.map(content => ({
      id: content.id,
      title: content.title,
      contentType: content.contentType,
      views: content.viewCount,
      likes: content.likeCount,
      engagementRate: content.viewCount > 0 ? ((content.likeCount / content.viewCount) * 100).toFixed(2) : 0,
      averageRating: content.ratingCount > 0 ? (content.ratingSum / content.ratingCount).toFixed(2) : 0,
      conversions: content.conversions.length,
      createdAt: content.createdAt
    }));

    res.json({
      totalContent: contentAnalytics.length,
      analytics: contentAnalytics
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.get("/journey", authenticate, requireAdmin, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - Number(days) * 86_400_000);

    const users = await prisma.user.findMany({
      where: { createdAt: { gte: since } },
      include: {
        recentlyViewed: {
          where: { viewedAt: { gte: since } },
          select: { id: true }
        },
        interactions: {
          where: { createdAt: { gte: since } },
          select: { id: true, liked: true }
        },
        conversions: {
          where: { createdAt: { gte: since } },
          select: { id: true, conversionType: true }
        },
        emailEngagements: {
          where: { createdAt: { gte: since } },
          select: { opened: true, clicked: true, converted: true }
        }
      }
    });

    const totalUsers = users.length;
    const usersPhonesVisited = users.filter(u => u.recentlyViewed.length > 0).length;
    const usersEngaged = users.filter(u => u.interactions.length > 0 || u.emailEngagements.length > 0).length;
    const usersConverted = users.filter(u => u.conversions.length > 0).length;

    const conversionsByType = {};
    users.forEach(user => {
      user.conversions.forEach(conv => {
        conversionsByType[conv.conversionType] = (conversionsByType[conv.conversionType] || 0) + 1;
      });
    });

    const totalEmailEngagements = users.reduce((sum, u) => sum + u.emailEngagements.length, 0);
    const emailOpened = users.reduce((sum, u) => sum + u.emailEngagements.filter(e => e.opened).length, 0);
    const emailClicked = users.reduce((sum, u) => sum + u.emailEngagements.filter(e => e.clicked).length, 0);
    const emailConverted = users.reduce((sum, u) => sum + u.emailEngagements.filter(e => e.converted).length, 0);

    const usersByDay = {};
    users.forEach(user => {
      const day = user.createdAt.toISOString().split('T')[0];
      usersByDay[day] = (usersByDay[day] || 0) + 1;
    });

    res.json({
      funnel: {
        totalUsers,
        visited: {
          count: usersPhonesVisited,
          percentage: totalUsers > 0 ? ((usersPhonesVisited / totalUsers) * 100).toFixed(2) : 0
        },
        engaged: {
          count: usersEngaged,
          percentage: totalUsers > 0 ? ((usersEngaged / totalUsers) * 100).toFixed(2) : 0
        },
        converted: {
          count: usersConverted,
          percentage: totalUsers > 0 ? ((usersConverted / totalUsers) * 100).toFixed(2) : 0
        }
      },
      conversionsByType,
      emailFunnel: {
        totalEngagements: totalEmailEngagements,
        opened: {
          count: emailOpened,
          rate: totalEmailEngagements > 0 ? ((emailOpened / totalEmailEngagements) * 100).toFixed(2) : 0
        },
        clicked: {
          count: emailClicked,
          rate: totalEmailEngagements > 0 ? ((emailClicked / totalEmailEngagements) * 100).toFixed(2) : 0
        },
        converted: {
          count: emailConverted,
          rate: totalEmailEngagements > 0 ? ((emailConverted / totalEmailEngagements) * 100).toFixed(2) : 0
        }
      },
      userGrowth: Object.entries(usersByDay)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, count]) => ({ date, count }))
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



router.get("/email/campaigns", authenticate, requireAdmin, async (req, res) => {
  try {
    const { days = 30, limit = 20 } = req.query;
    const since = new Date(Date.now() - Number(days) * 86_400_000);

    const campaigns = await prisma.emailCampaign.findMany({
      where: { createdAt: { gte: since } },
      select: {
        id: true,
        name: true,
        type: true,
        status: true,
        recipientCount: true,
        sentCount: true,
        openCount: true,
        clickCount: true,
        conversionCount: true,
        bounceCount: true,
        sentAt: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" },
      take: Number(limit)
    });

    const campaignAnalytics = campaigns.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      status: c.status,
      metrics: {
        sent: c.sentCount,
        opened: c.openCount,
        clicked: c.clickCount,
        converted: c.conversionCount,
        bounced: c.bounceCount,
        openRate: c.sentCount > 0 ? ((c.openCount / c.sentCount) * 100).toFixed(2) : 0,
        clickRate: c.sentCount > 0 ? ((c.clickCount / c.sentCount) * 100).toFixed(2) : 0,
        conversionRate: c.sentCount > 0 ? ((c.conversionCount / c.sentCount) * 100).toFixed(2) : 0,
        bounceRate: c.sentCount > 0 ? ((c.bounceCount / c.sentCount) * 100).toFixed(2) : 0
      },
      sentAt: c.sentAt,
      createdAt: c.createdAt
    }));

    const totalSent = campaigns.reduce((sum, c) => sum + c.sentCount, 0);
    const totalOpened = campaigns.reduce((sum, c) => sum + c.openCount, 0);
    const totalClicked = campaigns.reduce((sum, c) => sum + c.clickCount, 0);
    const totalConverted = campaigns.reduce((sum, c) => sum + c.conversionCount, 0);

    res.json({
      campaigns: campaignAnalytics,
      aggregated: {
        totalCampaigns: campaigns.length,
        totalSent,
        totalOpened,
        totalClicked,
        totalConverted,
        avgOpenRate: totalSent > 0 ? ((totalOpened / totalSent) * 100).toFixed(2) : 0,
        avgClickRate: totalSent > 0 ? ((totalClicked / totalSent) * 100).toFixed(2) : 0,
        avgConversionRate: totalSent > 0 ? ((totalConverted / totalSent) * 100).toFixed(2) : 0
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/email/campaign/:campaignId", authenticate, requireAdmin, async (req, res) => {
  try {
    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(req.params.campaignId) },
      include: {
        engagements: {
          select: {
            userId: true,
            opened: true,
            clicked: true,
            converted: true,
            bounced: true,
            openedAt: true,
            clickedAt: true,
            convertedAt: true
          }
        }
      }
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    const openRate = campaign.sentCount > 0 ? ((campaign.openCount / campaign.sentCount) * 100).toFixed(2) : 0;
    const clickRate = campaign.sentCount > 0 ? ((campaign.clickCount / campaign.sentCount) * 100).toFixed(2) : 0;
    const conversionRate = campaign.sentCount > 0 ? ((campaign.conversionCount / campaign.sentCount) * 100).toFixed(2) : 0;

    res.json({
      id: campaign.id,
      name: campaign.name,
      type: campaign.type,
      subject: campaign.subject,
      status: campaign.status,
      metrics: {
        sent: campaign.sentCount,
        opened: campaign.openCount,
        clicked: campaign.clickCount,
        converted: campaign.conversionCount,
        bounced: campaign.bounceCount,
        openRate,
        clickRate,
        conversionRate
      },
      engagement: campaign.engagements.map(e => ({
        userId: e.userId,
        opened: e.opened,
        clicked: e.clicked,
        converted: e.converted,
        bounced: e.bounced
      }))
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post("/conversions/track", authenticate, async (req, res) => {
  try {
    const { contentId, conversionType, source } = req.body;

    const conversion = await prisma.userConversion.create({
      data: {
        userId: req.user.id,
        contentId: Number(contentId),
        conversionType,
        source: source || "direct"
      }
    });

    res.json({ ok: true, conversionId: conversion.id });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


router.post("/email/engagement/track", async (req, res) => {
  try {
    const { campaignId, userId, eventType, metadata } = req.body;

    const engagement = await prisma.emailEngagement.findUnique({
      where: { campaignId_userId: { campaignId: Number(campaignId), userId: Number(userId) } }
    });

    if (!engagement) {
      return res.status(404).json({ error: "Engagement record not found" });
    }

    const updateData = {};
    const now = new Date();

    switch (eventType) {
      case "opened":
        updateData.opened = true;
        updateData.openedAt = now;
        break;
      case "clicked":
        updateData.clicked = true;
        updateData.clickedAt = now;
        break;
      case "converted":
        updateData.converted = true;
        updateData.convertedAt = now;
        break;
      case "bounced":
        updateData.bounced = true;
        updateData.bouncedAt = now;
        break;
    }

    const updated = await prisma.emailEngagement.update({
      where: { campaignId_userId: { campaignId: Number(campaignId), userId: Number(userId) } },
      data: updateData
    });

    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: Number(campaignId) },
      include: { engagements: true }
    });

    const openCount = campaign.engagements.filter(e => e.opened).length;
    const clickCount = campaign.engagements.filter(e => e.clicked).length;
    const conversionCount = campaign.engagements.filter(e => e.converted).length;
    const bounceCount = campaign.engagements.filter(e => e.bounced).length;

    await prisma.emailCampaign.update({
      where: { id: Number(campaignId) },
      data: {
        openCount,
        clickCount,
        conversionCount,
        bounceCount
      }
    });

    res.json({ ok: true, engagement: updated });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;