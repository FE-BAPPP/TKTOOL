import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

interface ListRunsOptions {
  moduleKey?: string;
  workspaceId?: string;
  take?: number;
}

@Injectable()
export class RunsService {
  constructor(private readonly prisma: PrismaService) {}

  async listRuns(options: ListRunsOptions) {
    const take = options.take && options.take > 0 ? Math.min(options.take, 100) : 20;

    return this.prisma.moduleRun.findMany({
      where: {
        moduleKey: options.moduleKey,
        workspaceId: options.workspaceId
      },
      orderBy: {
        createdAt: "desc"
      },
      take
    });
  }

  async getRunById(id: string) {
    return this.prisma.moduleRun.findUnique({
      where: { id }
    });
  }
}
