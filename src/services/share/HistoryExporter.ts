import { Share } from 'react-native';
import { ChatMessage, Room } from '../../types/chat';

export type ExportFormat = 'markdown' | 'txt' | 'json';

export function formatHistory(room: Room, messages: ChatMessage[], format: ExportFormat): string {
  const sorted = [...messages].sort((a, b) => a.timestamp - b.timestamp);
  if (format === 'json') {
    return JSON.stringify({ room, messages: sorted }, null, 2);
  }
  const header = format === 'markdown'
    ? `# ${room.name}\n_Created by ${room.createdBy}_\n`
    : `Room: ${room.name} (by ${room.createdBy})\n${'='.repeat(32)}`;
  const lines = sorted.map((m) => {
    const time = new Date(m.timestamp).toISOString().slice(11, 16);
    return format === 'markdown'
      ? `- **[${time}] ${m.senderName}**: ${m.text}`
      : `[${time}] ${m.senderName}: ${m.text}`;
  });
  return [header, ...lines].join('\n');
}

export async function shareHistory(room: Room, messages: ChatMessage[], format: ExportFormat) {
  const content = formatHistory(room, messages, format);
  return Share.share({ title: `${room.name} Chat History`, message: content });
}
