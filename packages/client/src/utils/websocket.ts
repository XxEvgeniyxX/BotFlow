export class WebSocketService {
  public socket: WebSocket;
  constructor(url: string) {
    this.socket = new WebSocket(url);
  }

  close() {
    this.socket.close();
  }

  send(data: any) {
    this.socket.send(JSON.stringify(data));
  }
}
