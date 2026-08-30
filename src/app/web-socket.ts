import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import * as SockJS from 'sockjs-client';
import { BackendServiceService } from './backend-service.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private readonly url_prod = '/ws';
  private stompClient: Client | null = null;
  private retryCount = 0;
  private readonly MAX_RETRIES = 10;
  private readonly RECONNECT_DELAY = 15000;
  private shouldReconnect = true;

  constructor(private backendService: BackendServiceService) { }

  connect(): void {
    if (this.stompClient?.active) {
      console.log('✅ WS already connected');
      return;
    }

    console.log(`🔌 Connecting WebSocket... (Attempt ${this.retryCount + 1})`);

    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(this.url_prod) as unknown as WebSocket,
      reconnectDelay: 0,
      debug: msg => console.log(msg)
    });

    this.stompClient.onConnect = () => {
      console.log('✅ WebSocket connected');
      this.retryCount = 0;
      this.subscribeTopics();
    };

    this.stompClient.onStompError = frame => {
      console.error('❌ Broker error:', frame);
    };

    this.stompClient.onWebSocketClose = () => {
      console.warn('⚠️ WebSocket closed');
      this.stompClient = null;

      if (!this.shouldReconnect) {
        console.log('🚫 Reconnect disabled');
        return;
      }

      if (this.retryCount >= this.MAX_RETRIES) {
        console.error('❌ Max retries reached. Stopping reconnect attempts.');
        this.shouldReconnect = false;
        return;
      }

      this.retryCount++;
      console.log(`🔁 Reconnecting in ${this.RECONNECT_DELAY / 1000}s... (Retry ${this.retryCount}/${this.MAX_RETRIES})`);
      setTimeout(() => this.connect(), this.RECONNECT_DELAY);
    };

    this.stompClient.activate();
  }

  disconnect(): void {
    console.log('🔌 Disconnecting WebSocket...');
    this.shouldReconnect = false;

    if (this.stompClient?.active) {
      this.stompClient.deactivate();
    }

    this.stompClient = null;
  }

  private subscribeTopics(): void {
    if (!this.stompClient) return;

    this.stompClient.subscribe('/topic/bot-state', (message: IMessage) => {
      const data = JSON.parse(message.body);
      console.log('📡 Bot State:', data);
      this.backendService.updateBotHealth(data);
    });

    this.stompClient.subscribe('/topic/positions', (message: IMessage) => {
      const data = JSON.parse(message.body);
      console.log('📡 Positions:', data);
      this.backendService.updateBotHealth({ positions: data });
    });

    this.stompClient.subscribe('/topic/activeStocks', (message: IMessage) => {
      const data = JSON.parse(message.body);
      console.log('📡 Active Stocks:', data);
      this.backendService.updateBotHealth({ activeStocks: data });
    });
  }
}
