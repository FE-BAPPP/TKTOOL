import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { APP_GUARD } from "@nestjs/core";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AuthController } from "./auth/auth.controller";
import { AuthService } from "./auth/auth.service";
import { JwtAuthGuard } from "./auth/jwt-auth.guard";
import { JwtStrategy } from "./auth/jwt.strategy";
import { ModulesService } from "./modules/modules.service";
import { PrismaService } from "./prisma/prisma.service";
import { RunsService } from "./runs/runs.service";
import { AiService } from "./core/services/ai.service";

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? "tktool-dev-secret",
      signOptions: { expiresIn: "7d" }
    })
  ],
  controllers: [AppController, AuthController],
  providers: [
    AppService,
    ModulesService,
    PrismaService,
    RunsService,
    AuthService,
    JwtStrategy,
    AiService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    }
  ]
})
export class AppModule {}