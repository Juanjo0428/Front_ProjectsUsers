import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { Subject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface NotificationMessage {
  type: string;
  payload: any;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private connection: HubConnection;
  private messages$ = new Subject<NotificationMessage>();
  private connectionState$ = new Subject<HubConnectionState>();

  constructor() {
    this.connection = new HubConnectionBuilder()
      .withUrl(`${environment.apiGatewayUrl}/notificationHub`)
      .withAutomaticReconnect()
      .build();

    this.setupConnection();
  }

  private setupConnection(): void {
    // Manejar reconexión automática
    this.connection.onreconnecting(() => {
      console.log('Reconectando a SignalR...');
      this.connectionState$.next(HubConnectionState.Reconnecting);
    });

    this.connection.onreconnected(() => {
      console.log('Reconectado a SignalR');
      this.connectionState$.next(HubConnectionState.Connected);
    });

    this.connection.onclose((error) => {
      console.log('Conexión cerrada:', error);
      this.connectionState$.next(HubConnectionState.Disconnected);
    });

    // Escuchar mensajes del servidor
    this.connection.on('ReceiveNotification', (message: any) => {
      this.messages$.next({
        type: message.type,
        payload: message.payload,
        timestamp: new Date()
      });
    });

    this.connection.on('ProjectUpdated', (project: any) => {
      this.messages$.next({
        type: 'project_updated',
        payload: project,
        timestamp: new Date()
      });
    });

    this.connection.on('TaskUpdated', (task: any) => {
      this.messages$.next({
        type: 'task_updated',
        payload: task,
        timestamp: new Date()
      });
    });
  }

  async start(): Promise<void> {
    try {
      if (this.connection.state === HubConnectionState.Disconnected) {
        await this.connection.start();
        console.log('SignalR conectado');
        this.connectionState$.next(HubConnectionState.Connected);
      }
    } catch (error) {
      console.error('Error al conectar SignalR:', error);
      this.connectionState$.next(HubConnectionState.Disconnected);
    }
  }

  async stop(): Promise<void> {
    try {
      if (this.connection.state !== HubConnectionState.Disconnected) {
        await this.connection.stop();
        this.connectionState$.next(HubConnectionState.Disconnected);
      }
    } catch (error) {
      console.error('Error al desconectar SignalR:', error);
    }
  }

  getMessages(): Observable<NotificationMessage> {
    return this.messages$.asObservable();
  }

  getConnectionState(): Observable<HubConnectionState> {
    return this.connectionState$.asObservable();
  }

  async joinGroup(groupName: string): Promise<void> {
    if (this.connection.state === HubConnectionState.Connected) {
      await this.connection.invoke('JoinGroup', groupName);
    }
  }

  async leaveGroup(groupName: string): Promise<void> {
    if (this.connection.state === HubConnectionState.Connected) {
      await this.connection.invoke('LeaveGroup', groupName);
    }
  }

  async sendMessage(message: string, groupName?: string): Promise<void> {
    if (this.connection.state === HubConnectionState.Connected) {
      await this.connection.invoke('SendMessage', message, groupName);
    }
  }

  isConnected(): boolean {
    return this.connection.state === HubConnectionState.Connected;
  }
}

