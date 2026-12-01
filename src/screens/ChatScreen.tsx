import React, { useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useChat } from '../context/ChatContext';
import { shareHistory } from '../services/share/HistoryExporter';
import { Room } from '../types/chat';

export const ChatScreen: React.FC<{ room: Room; onBack: () => void }> = ({ room, onBack }) => {
  const { engine, getMessages } = useChat();
  const [text, setText] = useState('');
  const messages = getMessages(room.id);

  const send = async () => {
    if (!text.trim()) return;
    await engine.sendMessage(room.id, text);
    setText('');
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Button title="Back" onPress={onBack} />
        <Text style={s.title}>{room.name}</Text>
        <View style={s.actions}>
          <Button title="Sync" onPress={() => engine.requestHistory(room.id)} />
          <Button title="Share" onPress={() => shareHistory(room, messages, 'markdown')} />
        </View>
      </View>
      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <View style={s.bubble}>
            <Text style={s.sender}>{item.senderName}</Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />
      <View style={s.row}>
        <TextInput style={s.input} placeholder="Message..." value={text} onChangeText={setText} />
        <Button title="Send" onPress={send} />
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: 6 },
  title: { fontSize: 18, fontWeight: '700' },
  bubble: { padding: 10, borderRadius: 8, backgroundColor: '#eef2ff', marginBottom: 6 },
  sender: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 },
});
