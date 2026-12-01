import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { BleTransport } from '../services/ble/BleTransport';
import { MockTransport } from '../services/ble/MockTransport';
import { MeshChatEngine } from '../services/chat/MeshChatEngine';
import { loadState, saveState } from '../services/storage/HistoryStorage';
import { ChatMessage, Peer, Room } from '../types/chat';

interface ChatCtx {
  engine: MeshChatEngine;
  rooms: Room[];
  peers: Peer[];
  mode: 'mock' | 'ble';
  setMode: (m: 'mock' | 'ble') => void;
  getMessages: (roomId: string) => ChatMessage[];
}

const Ctx = createContext<ChatCtx | null>(null);
const defaultPeer: Peer = { id: Math.random().toString(36).slice(2, 8), name: 'Me', lastSeen: Date.now() };

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<'mock' | 'ble'>('mock');
  const [, setTick] = useState(0);
  const engineRef = useRef<MeshChatEngine>(new MeshChatEngine(defaultPeer, new MockTransport()));

  useEffect(() => {
    const transport = mode === 'ble' ? new BleTransport() : new MockTransport();
    const eng = new MeshChatEngine(defaultPeer, transport);
    engineRef.current = eng;
    loadState().then((s) => {
      s.rooms.forEach((r) => eng.rooms.set(r.id, r));
      Object.values(s.messages).flat().forEach((m) => eng.addMessage(m));
      setTick((t) => t + 1);
    });
    transport.start(defaultPeer).catch(() => {});
    const unsub = eng.subscribe(() => {
      setTick((t) => t + 1);
      saveState({ peer: defaultPeer, rooms: [...eng.rooms.values()], messages: Object.fromEntries(eng.messages) });
    });
    return () => { unsub(); transport.stop(); };
  }, [mode]);

  return (
    <Ctx.Provider value={{
      engine: engineRef.current, rooms: [...engineRef.current.rooms.values()],
      peers: [...engineRef.current.peers.values()], mode, setMode,
      getMessages: (id) => engineRef.current.messages.get(id) ?? [],
    }}>{children}</Ctx.Provider>
  );
};

export const useChat = () => useContext(Ctx)!;
