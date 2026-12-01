import { ChatMessage, MeshPacket, Peer, Room } from '../../types/chat';
import { MeshTransport } from '../ble/Transport';

const uid = () => Math.random().toString(36).slice(2, 10);

export class MeshChatEngine {
  readonly rooms = new Map<string, Room>();
  readonly messages = new Map<string, ChatMessage[]>();
  readonly peers = new Map<string, Peer>();
  private seen = new Set<string>();
  private listeners = new Set<() => void>();

  constructor(readonly localPeer: Peer, private transport: MeshTransport) {
    this.transport.onPacket((p) => this.handlePacket(p));
    this.transport.onPeerDiscovered((peer) => {
      this.peers.set(peer.id, peer);
      this.notify();
    });
  }

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }
  protected notify() { this.listeners.forEach((cb) => cb()); }
  async createRoom(name: string): Promise<Room> {
    const room: Room = { id: uid(), name: name.trim(), createdBy: this.localPeer.name, createdAt: Date.now() };
    this.rooms.set(room.id, room);
    this.notify();
    await this.sendPacket('ROOM_ANNOUNCE', JSON.stringify(room));
    return room;
  }
  async sendMessage(roomId: string, text: string): Promise<ChatMessage> {
    const msg: ChatMessage = {
      id: uid(), roomId, senderId: this.localPeer.id,
      senderName: this.localPeer.name, text: text.trim(), timestamp: Date.now(),
    };
    this.addMessage(msg);
    await this.sendPacket('CHAT_MSG', JSON.stringify(msg));
    return msg;
  }

  protected async sendPacket(type: MeshPacket['type'], payload: string, ttl = 3) {
    const pkt: MeshPacket = { id: uid(), type, ttl, senderId: this.localPeer.id, payload };
    this.seen.add(pkt.id);
    await this.transport.broadcast(pkt);
  }
  async requestHistory(roomId: string): Promise<void> {
    const knownIds = (this.messages.get(roomId) ?? []).map((m) => m.id);
    await this.sendPacket('HISTORY_REQ', JSON.stringify({ roomId, knownIds }));
  }
  async shareHistory(roomId: string): Promise<void> {
    const msgs = this.messages.get(roomId) ?? [];
    await this.sendPacket('HISTORY_RES', JSON.stringify({ roomId, messages: msgs }));
  }
  addMessage(msg: ChatMessage): boolean {
    const list = this.messages.get(msg.roomId) ?? [];
    if (list.some((m) => m.id === msg.id)) return false;
    this.messages.set(msg.roomId, [...list, msg].sort((a, b) => a.timestamp - b.timestamp));
    this.notify();
    return true;
  }
  private async handlePacket(pkt: MeshPacket): Promise<void> {
    if (this.seen.has(pkt.id)) return;
    this.seen.add(pkt.id);
    if (pkt.type === 'ROOM_ANNOUNCE') {
      const room = JSON.parse(pkt.payload) as Room;
      this.rooms.set(room.id, room);
      this.notify();
    } else if (pkt.type === 'CHAT_MSG') {
      this.addMessage(JSON.parse(pkt.payload) as ChatMessage);
    } else if (pkt.type === 'HISTORY_REQ') {
      const { roomId, knownIds } = JSON.parse(pkt.payload) as { roomId: string; knownIds: string[] };
      const missing = (this.messages.get(roomId) ?? []).filter((m) => !knownIds.includes(m.id));
      if (missing.length) await this.sendPacket('HISTORY_RES', JSON.stringify({ roomId, messages: missing }));
    } else if (pkt.type === 'HISTORY_RES') {
      const { messages } = JSON.parse(pkt.payload) as { messages: ChatMessage[] };
      messages.forEach((m) => this.addMessage(m));
    }
    if (pkt.ttl > 1) await this.transport.broadcast({ ...pkt, ttl: pkt.ttl - 1 });
  }
}
