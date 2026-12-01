import { BleChunk, MeshPacket } from '../../types/chat';

export function encodeChunks(packet: MeshPacket, maxBytes = 120): BleChunk[] {
  const raw = JSON.stringify(packet);
  const total = Math.max(1, Math.ceil(raw.length / maxBytes));
  const chunks: BleChunk[] = [];
  for (let i = 0; i < total; i++) {
    chunks.push({
      msgId: packet.id,
      idx: i,
      total,
      data: raw.slice(i * maxBytes, (i + 1) * maxBytes),
    });
  }
  return chunks;
}

export class ChunkAssembler {
  private buffers = new Map<string, string[]>();

  push(chunk: BleChunk): MeshPacket | null {
    const slots = this.buffers.get(chunk.msgId) ?? new Array(chunk.total).fill('');
    slots[chunk.idx] = chunk.data;
    this.buffers.set(chunk.msgId, slots);
    if (slots.some((s) => s === '') && slots.length === chunk.total) {
      return null;
    }
    if (slots.filter(Boolean).length < chunk.total) return null;
    this.buffers.delete(chunk.msgId);
    return JSON.parse(slots.join('')) as MeshPacket;
  }
}
