import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import * as jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';

import Constant from 'src/common/constant';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';

import { CreateCommentUseCase } from './usecases/comment.usecase';

@WebSocketGateway({
  namespace: 'comments',
  cors: {
    origin: '*',
  },
})
export class AssessmentCommentGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly commentUseCase: CreateCommentUseCase) {}

  async handleConnection(client: Socket) {
    try {
      // Support token from auth object (recommended for Socket.io) or headers
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];
      
      if (!token) {
        console.log(`Connection rejected: No token provided for client ${client.id}`);
        client.disconnect();
        return;
      }

      const decoded = jwt.verify(token, Constant.JWT_SECRET) as AuthenticatedUser;
      client.data.user = decoded;
      console.log(`Client connected: ${client.id}, User: ${decoded.name} (${decoded.role})`);
    } catch (err) {
      console.log(`Connection rejected: Invalid token for client ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_assessment')
  handleJoinRoom(
    @MessageBody() assessmentId: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (!assessmentId) return;
    client.join(assessmentId);
    console.log(`User ${client.data.user?.name} joined room: ${assessmentId}`);
  }

  @SubscribeMessage('send_comment')
  async handleMessage(
    @MessageBody() data: { assessmentId: string; text: string; parentId?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;
    if (!user) {
      client.emit('error', { message: 'Unauthorized' });
      return;
    }

    if (!data.assessmentId || !data.text) {
      client.emit('error', { message: 'Missing required fields' });
      return;
    }

    try {
      const comment = await this.commentUseCase.execute(
        data.assessmentId,
        data.text,
        user,
        data.parentId,
      );

      // Broadcast to the room
      this.server.to(data.assessmentId).emit('new_comment', {
        ...comment,
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
        },
      });

      return { status: 'success', data: comment };
    } catch (error) {
      client.emit('error', { message: error.message });
      return { status: 'error', message: error.message };
    }
  }
}
