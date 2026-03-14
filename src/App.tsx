import { Canvas } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { Suspense, useState } from 'react';
import { GameScene3D } from './components/GameScene3D';
import { GameUI } from './components/GameUI';
import { WeaponRenderer } from './components/WeaponRenderer';
import { useGameStore, createDefaultPlayer } from './stores/game';
import { getMap } from './game/utils/maps';

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const { addPlayer, setLocalPlayer, setMap, setGameStatus } = useGameStore();

  const startGame = async () => {
    setConnecting(true);
    
    const playerId = generateId();
    const playerName = `Player_${playerId.substring(0, 4)}`;
    
    setLocalPlayer(playerId);
    addPlayer(createDefaultPlayer(playerId, playerName));
    
    const mapIndex = 0;
    setMap(getMap(mapIndex));
    setGameStatus('playing');
    
    setStarted(true);
    setConnecting(false);
  };

  if (!started) {
    return (
      <div className="start-screen">
        <h1>ARCHENEMY</h1>
        <p className="subtitle">Fast-Paced Multiplayer FPS</p>
        <button onClick={startGame} disabled={connecting}>
          {connecting ? 'Starting...' : 'PLAY'}
        </button>
        <div className="controls-info">
          WASD - Move | SHIFT - Sprint | Q - Slide | C - Crouch<br/>
          SPACE - Jump | LEFT CLICK - Shoot | RIGHT CLICK - Scope<br/>
          1-4 - Switch Weapon | R - Reload | MOUSE - Look
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Canvas shadows camera={{ fov: 75, near: 0.1, far: 1000 }}>
        <Suspense fallback={null}>
          <GameScene3D />
        </Suspense>
        <PointerLockControls />
      </Canvas>
      <GameUI />
      <WeaponRenderer />
    </div>
  );
}
