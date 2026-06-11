import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { Pool } from "pg";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const envCandidates = [
  resolve(__dirname, "../../.env"),
  resolve(process.cwd(), "apps/api/.env"),
  resolve(process.cwd(), ".env")
];

for (const envPath of envCandidates) {
  if (existsSync(envPath)) {
    config({ path: envPath });
    break;
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Create apps/api/.env and set a PostgreSQL connection string.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Minimal user type for auth operations
export interface DbUser {
  id: string;
  email: string;
  name: string | null;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

// Prisma v7 has complex generics that break NestJS extends.
// Use a raw client at runtime with inline types.
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public readonly client: ReturnType<typeof createPrismaClient>;

  constructor() {
    this.client = createPrismaClient();
  }

  get user() { return this.client.user; }
  get moduleRun() { return this.client.moduleRun; }
  get workspace() { return this.client.workspace; }

  async onModuleInit() {
    await (this.client as any)._connect();
  }

  async onModuleDestroy() {
    await (this.client as any)._disconnect();
  }
}

function createPrismaClient() {
  const client = new PrismaClient({ adapter } as any);

  return {
    user: {
      findUnique: (args: { where: { id?: string; email?: string } }) =>
        (client as any).user.findUnique(args) as Promise<DbUser | null>,
      create: (args: { data: { email: string; password: string; name?: string } }) =>
        (client as any).user.create(args) as Promise<DbUser>,
      findFirst: (args: { where: { id?: string; email?: string } }) =>
        (client as any).user.findFirst(args) as Promise<DbUser | null>
    },
    moduleRun: {
      create: (args: any) => (client as any).moduleRun.create(args),
      findMany: (args: any) => (client as any).moduleRun.findMany(args),
      findUnique: (args: any) => (client as any).moduleRun.findUnique(args)
    },
    workspace: {
      findUnique: (args: any) => (client as any).workspace.findUnique(args),
      create: (args: any) => (client as any).workspace.create(args)
    },
    _connect: () => client.$connect(),
    _disconnect: () => client.$disconnect()
  };
}