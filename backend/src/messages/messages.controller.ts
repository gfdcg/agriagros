import { Controller, Get, Post, Body, Param, UseGuards, Patch } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('messages')
@UseGuards(AuthGuard('jwt'))
export class MessagesController {
    constructor(private readonly messagesService: MessagesService) { }

    @Post()
    create(@CurrentUser() user: any, @Body() createMessageDto: CreateMessageDto) {
        return this.messagesService.create(user.userId, createMessageDto);
    }

    @Get()
    findAll(@CurrentUser() user: any) {
        return this.messagesService.findAll(user.userId);
    }

    @Get('conversation/:otherId')
    getConversation(@CurrentUser() user: any, @Param('otherId') otherId: string) {
        return this.messagesService.getConversation(user.userId, +otherId);
    }

    @Patch('read/:senderId')
    markAsRead(@CurrentUser() user: any, @Param('senderId') senderId: string) {
        return this.messagesService.markAsRead(user.userId, +senderId);
    }
}
