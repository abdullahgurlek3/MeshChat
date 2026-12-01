import { MeshPacket, Peer } from '../../types/chat';
import { ChunkAssembler, encodeChunks } from './PacketCodec';
import { MeshTransport, PacketListener, PeerListener } from './Transport';

export const MESH_SERVICE_UUID = '0000fe99-0000-1000-8000-00805f9b34fb';
export const MESH_CHAR_UUID = '0000fe9a-0000-1000-8000-00805f9b34fb';

export class BleTransport implements MeshTransport {
  readonly mode = 'ble' as const;
  private packetListeners = new Set<PacketListener>();
  private peerListeners = new Set<PeerListener>();
  private assembler = new ChunkAssembler();
  private manager: any = null;

  async start(_localPeer: Peer): Promise<void> {
    const { BleManager } = require('react-native-ble-plx');
    this.manager = new BleManager();
    this.manager.startDeviceScan([MESH_SERVICE_UUID], null, (_err: any, dev: any) => {
      if (!dev) return;
      this.peerListeners.forEach((cb) =>
        cb({ id: dev.id, name: dev.name || 'BLE Peer', lastSeen: Date.now() })
      );
    });
  }

  async stop(): Promise<void> {
    this.manager?.stopDeviceScan();
    this.manager?.destroy();
    this.manager = null;
  }

  async broadcast(packet: MeshPacket): Promise<void> {
    if (!this.manager) return;
    const chunks = encodeChunks(packet);
    const devices = await this.manager.connectedDevices([MESH_SERVICE_UUID]);
    for (const dev of devices) {
      for (const chunk of chunks) {
        const b64 = Buffer.from(JSON.stringify(chunk)).toString('base64');
        await dev.writeCharacteristicWithResponseForService(
          MESH_SERVICE_UUID, MESH_CHAR_UUID, b64
        );
      }
    }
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
