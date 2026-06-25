import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function uniqueSlug(model, base, excludeId) {
  let slug = slugify(base);
  let n = 0;
  
  while (true) {
    const candidate = n === 0 ? slug : `${slug}-${n}`;
    
    try {
      let existing = null;
      
      if (model === "service") {
        existing = await prisma.service.findUnique({ where: { slug: candidate } });
      } else if (model === "product") {
        existing = await prisma.product.findUnique({ where: { slug: candidate } });
      } else if (model === "tag") {
        existing = await prisma.tag.findUnique({ where: { slug: candidate } });
      } else {
        throw new Error(`Unknown model: ${model}`);
      }
      
      if (!existing || (excludeId && existing.id === excludeId)) {
        return candidate;
      }
      
      n++;
      if (n > 100) {
        return `${slug}-${Date.now()}`;
      }
    } catch (error) {
      console.error("Error in uniqueSlug:", error);
      return `${slug}-${Date.now()}`;
    }
  }
}

export function visibilityFilter(user) {
  if (!user) return { visibility: "PUBLIC", isActive: true };
  
  const role = user.role;
  
  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    return { isActive: true };
  }
  
  if (role === "EMPLOYEE_USER") {
    return {
      OR: [
        { visibility: "PUBLIC" },
        { visibility: "MEMBERS_ONLY" },
        { visibility: "EMPLOYEES_ONLY" },
      ],
      isActive: true,
    };
  }
  
  if (role === "REGISTERED_USER") {
    return {
      OR: [
        { visibility: "PUBLIC" },
        { visibility: "MEMBERS_ONLY" },
      ],
      isActive: true,
    };
  }
  
  return { visibility: "PUBLIC", isActive: true };
}

export default { slugify, uniqueSlug, visibilityFilter };