export interface Peer {
  id: string;
  name: string;
  lastSeen: number;
}

export interface Room {
  id: string;
  name: string;
  createdBy: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export type PacketType =
  | 'ROOM_ANNOUNCE'
  | 'CHAT_MSG'
  | 'HISTORY_REQ'
  | 'HISTORY_RES';

export interface MeshPacket {
  id: string;
  type: PacketType;
  ttl: number;
  senderId: string;
  payload: string;
}

export interface BleChunk {
  msgId: string;
  idx: number;
  total: number;
  data: string;
}
