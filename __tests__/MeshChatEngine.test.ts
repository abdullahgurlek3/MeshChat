import { MockTransport } from '../src/services/ble/MockTransport';
import { MeshChatEngine } from '../src/services/chat/MeshChatEngine';

describe('MeshChatEngine', () => {
  it('creates rooms, exchanges messages, and syncs history afterward', async () => {
    const tA = new MockTransport();
    const tB = new MockTransport();
    const alice = new MeshChatEngine({ id: 'a', name: 'Alice', lastSeen: 0 }, tA);
    await tA.start(alice.localPeer);

    const room = await alice.createRoom('Trail Team');
    await alice.sendMessage(room.id, 'First message before Bob arrived');

    const bob = new MeshChatEngine({ id: 'b', name: 'Bob', lastSeen: 0 }, tB);
    await tB.start(bob.localPeer);
    await bob.requestHistory(room.id);

    const bobMsgs = bob.messages.get(room.id) ?? [];
    expect(bobMsgs.map((m) => m.text)).toEqual(['First message before Bob arrived']);

    await bob.sendMessage(room.id, 'Hey Alice!');
    expect((alice.messages.get(room.id) ?? []).length).toBe(2);

    await tA.stop();
    await tB.stop();
  });
});
