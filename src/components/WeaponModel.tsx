import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/game';

export function WeaponModel() {
  const { gameState, localPlayerId } = useGameStore();
  const localPlayer = localPlayerId ? gameState.players.get(localPlayerId) : null;
  const weaponRef = useRef<THREE.Group>(null);
  
  const weapon = localPlayer?.weaponSlots[localPlayer.currentWeaponIndex]?.weapon;
  
  useFrame((state) => {
    if (weaponRef.current) {
      const time = state.clock.elapsedTime;
      weaponRef.current.position.y = -0.3 + Math.sin(time * 2) * 0.005;
      weaponRef.current.rotation.z = Math.sin(time * 1.5) * 0.005;
    }
  });

  if (!weapon) return null;

  const isScoping = weapon.isScoping;

  return (
    <group position={isScoping ? [0.25, -0.35, -0.8] : [0.3, -0.3, -0.6]} rotation={isScoping ? [-0.1, -0.2, 0] : [0, 0, 0]} scale={isScoping ? 0.9 : 1}>
      <group ref={weaponRef}>
        {weapon.type === 'primary' && (
          <>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.06, 0.08, 0.5]} />
              <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.05, 0.1]} castShadow>
              <boxGeometry args={[0.05, 0.03, 0.25]} />
              <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.02, 0.35]} castShadow>
              <boxGeometry args={[0.04, 0.04, 0.15]} />
              <meshStandardMaterial color="#111111" metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.02, -0.15]} castShadow>
              <boxGeometry args={[0.08, 0.06, 0.12]} />
              <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.01, 0.4]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 0.12, 8]} />
              <meshStandardMaterial color="#333333" metalness={0.9} roughness={0.1} />
            </mesh>
          </>
        )}
        
        {weapon.type === 'secondary' && (
          <>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.05, 0.12, 0.25]} />
              <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.04, -0.05]} castShadow>
              <boxGeometry args={[0.04, 0.06, 0.1]} />
              <meshStandardMaterial color="#222222" metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.04, 0.05]} castShadow>
              <boxGeometry args={[0.035, 0.04, 0.1]} />
              <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.07, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />
              <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.1} />
            </mesh>
          </>
        )}
        
        {weapon.type === 'melee' && (
          <>
            <mesh position={[0, 0, -0.15]} castShadow>
              <boxGeometry args={[0.02, 0.03, 0.25]} />
              <meshStandardMaterial color="#3a2a1a" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.05]} castShadow>
              <boxGeometry args={[0.025, 0.08, 0.15]} />
              <meshStandardMaterial color="#555555" metalness={0.9} roughness={0.2} />
            </mesh>
          </>
        )}
        
        {weapon.type === 'utility' && (
          <mesh castShadow>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#3a5a3a" roughness={0.6}>
              <meshStandardMaterial color="#4a7a4a" roughness={0.5} />
            </meshStandardMaterial>
            <mesh position={[0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.008, 0.008, 0.08, 8]} />
              <meshStandardMaterial color="#888888" metalness={0.9} />
            </mesh>
            <mesh position={[-0.04, 0.04, 0]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.5} />
            </mesh>
          </mesh>
        )}
      </group>
    </group>
  );
}
