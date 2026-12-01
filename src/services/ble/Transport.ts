import { MeshPacket, Peer } from '../../types/chat';

export type PacketListener = (packet: MeshPacket) => void;
export type PeerListener = (peer: Peer) => void;

export interface MeshTransport {
  readonly mode: 'ble' | 'mock';
  start(localPeer: Peer): Promise<void>;
  stop(): Promise<void>;
  broadcast(packet: MeshPacket): Promise<void>;
  onPacket(listener: PacketListener): () => void;
  onPeerDiscovered(listener: PeerListener): () => void;
}
