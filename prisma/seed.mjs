import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(path.join(here, "seed-data.json"), "utf8"));

// Admin credentials — change via env vars when seeding for production.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "tanmaykundu439@gmail.com").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "2";
const ADMIN_NAME = process.env.ADMIN_NAME || "Tanmoy Kundu";
const ADMIN_MOBILE = process.env.ADMIN_MOBILE || "9000000000";

const prisma = new PrismaClient();

async function main() {
  for (const p of data.products) {
    const row = {
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      oldPrice: p.oldPrice,
      description: p.description,
      fabric: p.fabric,
      imageUrl: p.imageUrl,
      rating: p.rating,
      reviews: p.reviews,
      isNew: p.isNew,
    };
    await prisma.product.upsert({
      where: { id: p.id },
      update: row,
      create: row,
    });
  }

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { name: ADMIN_NAME, role: "ADMIN", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10), mobile: ADMIN_MOBILE },
    create: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: "ADMIN",
      mobile: ADMIN_MOBILE,
    },
  });

  const products = await prisma.product.count();
  const users = await prisma.user.count();
  console.log(`Seed complete: ${products} products, ${users} user (admin: ${ADMIN_EMAIL})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
