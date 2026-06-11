import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { AppService } from "./app.service";
import { ModulesService } from "./modules/modules.service";
import { RunsService } from "./runs/runs.service";
import { Public } from "./auth/public.decorator";

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly modulesService: ModulesService,
    private readonly runsService: RunsService
  ) {}

  @Public()
  @Get("health")
  health() {
    return this.appService.getHealth();
  }

  @Get("modules")
  modules() {
    return this.modulesService.getModules();
  }

  @Get("modules/:key")
  moduleByKey(@Param("key") key: string) {
    return this.modulesService.getModuleByKey(key);
  }

  @Post("modules/:key/run")
  async runModule(@Param("key") key: string, @Body() body: Record<string, unknown>) {
    return this.modulesService.runModule(key, body);
  }

  @Get("capabilities")
  capabilities() {
    return this.modulesService.getCapabilities();
  }

  @Get("runs")
  async runs(
    @Query("moduleKey") moduleKey?: string,
    @Query("workspaceId") workspaceId?: string,
    @Query("take") take?: string
  ) {
    return this.runsService.listRuns({
      moduleKey,
      workspaceId,
      take: take ? Number(take) : undefined
    });
  }

  @Get("runs/:id")
  async runById(@Param("id") id: string) {
    return this.runsService.getRunById(id);
  }
}
