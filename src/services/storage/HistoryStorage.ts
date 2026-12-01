import { ChatMessage, Peer, Room } from '../../types/chat';

export interface StoredState {
  peer?: Peer;
  rooms: Room[];
  messages: Record<string, ChatMessage[]>;
}

const KEY = 'meshchat_state_v1';
let memoryFallback: string | null = null;

function getStore() {
  try {
    return require('@react-native-async-storage/async-storage').default;
  } catch {
    return {
      getItem: async () => memoryFallback,
      setItem: async (_k: string, v: string) => { memoryFallback = v; },
    };
  }
}

export async function loadState(): Promise<StoredState> {
  const raw = await getStore().getItem(KEY);
  if (!raw) return { rooms: [], messages: {} };
  try {
    return JSON.parse(raw) as StoredState;
  } catch {
    return { rooms: [], messages: {} };
  }
}

export async function saveState(state: StoredState): Promise<void> {
  await getStore().setItem(KEY, JSON.stringify(state));
}
