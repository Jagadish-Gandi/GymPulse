import { PrismaClient } from '@prisma/client';

let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

// Global flag to track database offline status.
// If the connection fails once, we bypass Prisma immediately to make all subsequent page loads instant.
if (global.isDbOffline === undefined) {
  global.isDbOffline = false;
}

export async function runQuery(queryFn, fallbackFn) {
  if (global.isDbOffline) {
    return fallbackFn();
  }
  try {
    return await queryFn();
  } catch (err) {
    const errMsg = err.message || "";
    if (
      errMsg.includes("Server selection timeout") ||
      errMsg.includes("refused") ||
      errMsg.includes("Can't reach database") ||
      errMsg.includes("P1001") ||
      errMsg.includes("P2024") ||
      errMsg.includes("unknown")
    ) {
      global.isDbOffline = true;
      console.warn("⚠️ GymPulse Database Connection Refused. Switched to instant in-memory Mock Mode.");
    }
    return fallbackFn();
  }
}

export default prisma;
