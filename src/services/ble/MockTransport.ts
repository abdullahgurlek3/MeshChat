import { MeshPacket, Peer } from '../../types/chat';
import { ChunkAssembler, encodeChunks } from './PacketCodec';
import { MeshTransport, PacketListener, PeerListener } from './Transport';

const bus = new Set<MockTransport>();

export class MockTransport implements MeshTransport {
  readonly mode = 'mock' as const;
  private localPeer: Peer | null = null;
  private packetListeners = new Set<PacketListener>();
  private peerListeners = new Set<PeerListener>();
  private assembler = new ChunkAssembler();

  async start(localPeer: Peer): Promise<void> {
    this.localPeer = localPeer;
    bus.add(this);
    bus.forEach((other) => {
      if (other !== this && other.localPeer) {
        this.peerListeners.forEach((cb) => cb(other.localPeer!));
        other.peerListeners.forEach((cb) => cb(localPeer));
      }
    });
  }

  async stop(): Promise<void> {
    bus.delete(this);
  }

  async broadcast(packet: MeshPacket): Promise<void> {
    const chunks = encodeChunks(packet);
    bus.forEach((peer) => {
      if (peer === this) return;
      for (const chunk of chunks) {
        const assembled = peer.assembler.push(chunk);
        if (assembled) peer.packetListeners.forEach((cb) => cb(assembled));
      }
    });
  }

  onPacket(cb: PacketListener): () => void {
    this.packetListeners.add(cb);
    return () => this.packetListeners.delete(cb);
  }

  onPeerDiscovered(cb: PeerListener): () => void {
    this.peerListeners.add(cb);
    return () => this.peerListeners.delete(cb);
  }
}
