import React, { useState } from 'react';
import { SafeAreaView } from 'react-native';
import { ChatProvider } from './src/context/ChatContext';
import { ChatScreen } from './src/screens/ChatScreen';
import { RoomsScreen } from './src/screens/RoomsScreen';
import { Room } from './src/types/chat';

export default function App() {
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);

  return (
    <ChatProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {activeRoom ? (
          <ChatScreen room={activeRoom} onBack={() => setActiveRoom(null)} />
        ) : (
          <RoomsScreen onSelect={setActiveRoom} />
        )}
      </SafeAreaView>
    </ChatProvider>
  );
}
