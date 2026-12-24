import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(path.join(here, "seed-data.json"), "utf8"));

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);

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

  for (const u of data.users) {
    const row = {
      id: u.id,
      name: u.name,
      email: u.email,
      passwordHash,
    };
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, passwordHash },
      create: row,
    });
  }

  const products = await prisma.product.count();
  const users = await prisma.user.count();
  console.log(`Seed complete: ${products} products, ${users} users (demo password: demo1234)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
