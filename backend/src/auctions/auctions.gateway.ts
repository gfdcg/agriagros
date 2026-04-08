
import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class AuctionsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        // console.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        // console.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('joinAuction')
    handleJoinAuction(
        @MessageBody() auctionId: number,
        @ConnectedSocket() client: Socket,
    ) {
        client.join(`auction_${auctionId}`);
        // console.log(`Client ${client.id} joined auction_${auctionId}`);
        return { event: 'joined', data: auctionId };
    }

    @SubscribeMessage('leaveAuction')
    handleLeaveAuction(
        @MessageBody() auctionId: number,
        @ConnectedSocket() client: Socket,
    ) {
        client.leave(`auction_${auctionId}`);
        // console.log(`Client ${client.id} left auction_${auctionId}`);
        return { event: 'left', data: auctionId };
    }

    // Helper method to broadcast updates to a specific auction room
    broadcastToAuction(auctionId: number, event: string, data: any) {
        this.server.to(`auction_${auctionId}`).emit(event, data);
    }

    // Helper method to broadcast global updates (e.g., new auction created)
    broadcastGlobal(event: string, data: any) {
        this.server.emit(event, data);
    }
}
