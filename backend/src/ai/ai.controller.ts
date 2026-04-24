import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body() body: { message: string, history?: any[] }) {
    const { message, history } = body;
    return this.aiService.chat(message, history || []);
  }
}
