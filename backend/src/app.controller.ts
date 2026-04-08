import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService
  ) { }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('db-check')
  async checkDb() {
    try {
      const userCount = await this.prisma.user.count();
      const lastUsers = await this.prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { email: true, createdAt: true }
      });
      return { status: 'ok', message: 'Database connected', userCount, lastUsers };
    } catch (e: any) {
      return { status: 'error', message: e.message };
    }
  }
}
