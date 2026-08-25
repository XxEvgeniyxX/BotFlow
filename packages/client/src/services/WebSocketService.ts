import { GeneralTypes as GT } from "@botflow/shared/src/GeneralTypes";
import { v4 as uuidv4 } from "uuid";



/**
 * Хук для управления WebSocket соединением
 * @param url - URL WebSocket сервера
 * @returns Объект WebSocket или null, если соединение не установлено
 *
 * @example
 * const socket = useWebSocket('wss://example.com/socket');
 *
 * // Отправка сообщения
 * if (socket && socket.readyState === WebSocket.OPEN) {
 *   socket.send(JSON.stringify({ type: 'ping' }));
 * }
 */


class MyWebSocket {
  public socket: WebSocket
  public listeners: Map<string, { 
    type: GT.SocketTypes; 
    callback: (data: any) => unknown;
  }>
  constructor(private url: string){
    this.socket = new WebSocket(url)
    this.listeners = new Map()
    this.start()
  }

  private start(){
    this.socket.onopen = () => {
      this.socket.onmessage = ((event: MessageEvent<any>) => {
        const data: GT.SocketEntities = JSON.parse(event.data)
        this.listeners.forEach(listener => {
          if(listener.type !== data.type) return
          listener.callback(data.body)
        })
      })
    }
  }

  addListener<T extends GT.SocketTypes>(type: T, callback: (data: Extract<GT.SocketEntities, {type: T}>['body']) => unknown){
    const id = uuidv4()
    this.listeners.set(id, { type, callback});
    return {delete: () => {this.listeners.delete(id)}}
  }
  send(data: GT.SocketEntities){
    this.socket.send(JSON.stringify(data))
  }
  deleteAllListeners(){
    this.listeners.clear()
  }
}

export const WebSocketGeneral = new MyWebSocket("ws://localhost:7000/listeners")
