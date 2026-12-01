import { ChunkAssembler, encodeChunks } from '../src/services/ble/PacketCodec';
import { MeshPacket } from '../src/types/chat';

describe('PacketCodec', () => {
  it('splits and reassembles out-of-order BLE chunks', () => {
    const packet: MeshPacket = {
      id: 'pkt-1',
      type: 'CHAT_MSG',
      ttl: 3,
      senderId: 'peer-a',
      payload: 'Hello over Bluetooth mesh! '.repeat(4),
    };

    const chunks = encodeChunks(packet, 40);
    expect(chunks.length).toBeGreaterThan(1);

    const assembler = new ChunkAssembler();
    const reversed = [...chunks].reverse();
    let result: MeshPacket | null = null;
    for (const c of reversed) {
      result = assembler.push(c);
    }
    expect(result).toEqual(packet);
  });
});
