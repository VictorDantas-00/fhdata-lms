import { PrismaClient } from '@prisma/client'

// Singleton do Prisma Client para o app (rotas/servidor). Em dev o hot-reload do
// Next reavalia os módulos a cada mudança; sem cache global isso abriria uma nova
// conexão por reload e esgotaria o pool do Postgres. Guardamos a instância no
// globalThis fora de produção. O DATABASE_URL vem do `.env`/`.env.local` que o
// Next carrega automaticamente.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
