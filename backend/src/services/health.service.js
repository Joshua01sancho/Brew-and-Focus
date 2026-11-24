import { prisma } from '../db/client.js';

export async function checkDatabase() {
  await prisma.$queryRaw`SELECT 1`;
}
