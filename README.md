<p align="center">
  <img src="./assets/icon.png" alt="MeshChat Logo" width="180" />
</p>

# MeshChat

Cross-platform mobile chat app (React Native + Expo + TypeScript) for offline **Bluetooth Low Energy (BLE)** messaging, **room creation**, and **post-chat history sharing**.

## Features
- **Rooms**: Create and discover nearby chat rooms (`ROOM_ANNOUNCE`).
- **BLE Mesh Messaging**: Chunked BLE packets (`PacketCodec`) with deduplication and TTL-based relay (`MeshChatEngine`).
- **Share History Afterward**:
  - **Peer-to-Peer Sync**: Sync missing messages with nearby peers (`HISTORY_REQ` / `HISTORY_RES`).
  - **OS Share / Export**: Export room transcripts as Markdown, TXT, or JSON (`HistoryExporter`).
- **Local Persistence**: Saves rooms and chat history locally (`HistoryStorage`).

## Getting Started

```bash
npm install
npm start
```

- Scan the QR code with **Expo Go** (sign in with the same Expo account on CLI via `npx expo login` and in Expo Go).
- **Simulator Mode (`Mode: Sim`)**: Default in Expo Go for local testing without BLE hardware.
- **Bluetooth Mode (`Mode: BLE`)**: Requires a custom native dev build (`npx expo prebuild` or EAS Build) with `react-native-ble-plx`.

## Scripts

```bash
npm test       # Run Jest unit tests
npm run typecheck  # Run TypeScript check
```
