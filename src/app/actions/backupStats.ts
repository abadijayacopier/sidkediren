'use server';

import prisma from '@/lib/prisma';

export async function getDatabaseSize() {
  try {
    const sizeQuery = await prisma.$queryRaw<Array<{ size_mb: string | number | null }>>`
      SELECT ROUND(pg_database_size(current_database())::numeric / 1024 / 1024, 2) AS size_mb
    `;

    if (sizeQuery && sizeQuery.length > 0 && sizeQuery[0].size_mb !== null) {
      return `${sizeQuery[0].size_mb} MB`;
    }
    return '~ MB';
  } catch (error) {
    console.error('Failed to get database size:', error);
    return '~ MB';
  }
}
