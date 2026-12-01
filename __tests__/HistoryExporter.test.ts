jest.mock('react-native', () => ({ Share: { share: jest.fn() } }));

import { formatHistory } from '../src/services/share/HistoryExporter';
import { ChatMessage, Room } from '../src/types/chat';

describe('HistoryExporter', () => {
  const room: Room = { id: 'r1', name: 'Campfire', createdBy: 'Alice', createdAt: 1000 };
  const msgs: ChatMessage[] = [
    { id: 'm1', roomId: 'r1', senderId: 'a', senderName: 'Alice', text: 'Hi!', timestamp: 60_000 },
    { id: 'm2', roomId: 'r1', senderId: 'b', senderName: 'Bob', text: 'Hello!', timestamp: 120_000 },
  ];

  it('formats markdown, txt, and json transcripts', () => {
    const md = formatHistory(room, msgs, 'markdown');
    expect(md).toContain('# Campfire');
    expect(md).toContain('**[');
    expect(md).toContain('Alice**: Hi!');

    const txt = formatHistory(room, msgs, 'txt');
    expect(txt).toContain('Room: Campfire');
    expect(txt).toContain('Bob: Hello!');

    const parsed = JSON.parse(formatHistory(room, msgs, 'json'));
    expect(parsed.room.name).toBe('Campfire');
    expect(parsed.messages).toHaveLength(2);
  });
});
