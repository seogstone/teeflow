import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations'
  },
  engine: 'classic',
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://teeflow:teeflow@localhost:5432/teeflow?schema=public'
  }
});
