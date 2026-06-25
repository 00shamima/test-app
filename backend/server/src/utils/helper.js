import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const slugify = (str) => str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");

export async function uniqueSlug(model, base, id) {
  let slug = slugify(base), n = 0;
  while (true) {
    const candidate = n === 0 ? slug : `${slug}-${n}`;
    const exists = await prisma[model].findUnique({ where: { slug: candidate } });
    if (!exists || exists.id === id) return candidate;
    n++;
  }
}