import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // 迁移走直连，避免 Neon 连接池在 DDL/锁上的限制
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
