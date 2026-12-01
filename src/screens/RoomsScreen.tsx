import React, { useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useChat } from '../context/ChatContext';
import { Room } from '../types/chat';

export const RoomsScreen: React.FC<{ onSelect: (r: Room) => void }> = ({ onSelect }) => {
  const { engine, rooms, peers, mode, setMode } = useChat();
  const [name, setName] = useState('');

  const create = async () => {
    if (!name.trim()) return;
    const room = await engine.createRoom(name);
    setName('');
    onSelect(room);
  };

  return (
    <View style={s.container}>
      <View style={s.row}>
        <Text style={s.title}>MeshChat ({peers.length} peers)</Text>
        <Button title={mode === 'mock' ? 'Mode: Sim' : 'Mode: BLE'} onPress={() => setMode(mode === 'mock' ? 'ble' : 'mock')} />
      </View>
      <View style={s.row}>
        <TextInput style={s.input} placeholder="New room name..." value={name} onChangeText={setName} />
        <Button title="Create" onPress={create} />
      </View>
      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => onSelect(item)}>
            <Text style={s.roomName}>{item.name}</Text>
            <Text style={s.meta}>by {item.createdBy}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 20, fontWeight: '700' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 },
  card: { padding: 14, borderRadius: 10, backgroundColor: '#f2f4f7', marginBottom: 8 },
  roomName: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 12, color: '#666', marginTop: 2 },
});
