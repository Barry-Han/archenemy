import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../stores/game';

export function WeaponRenderer() {
  const { gameState, localPlayerId } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const weaponGroupRef = useRef<THREE.Group | null>(null);
  const animationRef = useRef<number>(0);
  
  const localPlayer = localPlayerId ? gameState.players.get(localPlayerId) : null;
  const weapon = localPlayer?.weaponSlots[localPlayer.currentWeaponIndex]?.weapon;

  useEffect(() => {
    if (!containerRef.current) return;
    
    console.log('WeaponRenderer: Initializing Three.js...');
    
    const width = 400;
    const height = 400;
    
    try {
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(window.devicePixelRatio);
      containerRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
      console.log('WeaponRenderer: Renderer created');
      
      const scene = new THREE.Scene();
      sceneRef.current = scene;
      
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 100);
      camera.position.set(0.25, -0.15, 0.4);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;
      
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);
      
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(1, 2, 1);
      scene.add(directionalLight);
      
      const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
      backLight.position.set(-1, -1, -1);
      scene.add(backLight);
      
      const weaponGroup = new THREE.Group();
      weaponGroupRef.current = weaponGroup;
      scene.add(weaponGroup);
      
      const animate = () => {
        animationRef.current = requestAnimationFrame(animate);
        if (weaponGroupRef.current) {
          const time = performance.now() / 1000;
          weaponGroupRef.current.position.y = Math.sin(time * 2) * 0.002;
        }
        if (sceneRef.current && cameraRef.current) {
          renderer.render(sceneRef.current, cameraRef.current);
        }
      };
      animate();
      console.log('WeaponRenderer: Animation started');
      
      return () => {
        cancelAnimationFrame(animationRef.current);
        if (rendererRef.current) {
          rendererRef.current.dispose();
        }
        if (containerRef.current && rendererRef.current?.domElement) {
          try {
            containerRef.current.removeChild(rendererRef.current.domElement);
          } catch (e) {
            // Element may already be removed
          }
        }
      };
    } catch (error) {
      console.error('WeaponRenderer: Error initializing:', error);
    }
  }, []);

  useEffect(() => {
    if (!weaponGroupRef.current || !weapon) {
      console.log('WeaponRenderer: No weapon or group');
      return;
    }
    
    console.log('WeaponRenderer: Building weapon:', weapon.type, weapon.name);
    
    const group = weaponGroupRef.current;
    group.clear();
    
    const isScoping = weapon.isScoping;
    
    if (weapon.type === 'primary') {
      const gunMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.8, roughness: 0.3 });
      const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9, roughness: 0.2 });
      
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.4), gunMaterial);
      group.add(body);
      
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.2), darkMaterial);
      barrel.position.set(0, 0.04, 0.08);
      group.add(barrel);
      
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.1, 0.035), darkMaterial);
      handle.position.set(0, -0.07, 0.08);
      handle.rotation.x = 0.3;
      group.add(handle);
      
      const scope = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.12), darkMaterial);
      scope.position.set(0, 0.05, -0.04);
      group.add(scope);
      
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), darkMaterial);
      muzzle.position.set(0, 0, 0.24);
      muzzle.rotation.x = Math.PI / 2;
      group.add(muzzle);
      
      const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.08, 0.025), darkMaterial);
      magazine.position.set(0, -0.05, 0.02);
      group.add(magazine);
    } else if (weapon.type === 'secondary') {
      const gunMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.3 });
      const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7, roughness: 0.4 });
      
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.2), gunMaterial);
      group.add(body);
      
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.1), darkMaterial);
      barrel.position.set(0, 0.02, 0.12);
      group.add(barrel);
      
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.035), darkMaterial);
      handle.position.set(0, -0.06, 0);
      handle.rotation.x = 0.2;
      group.add(handle);
    } else if (weapon.type === 'melee') {
      const handleMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.8 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.2 });
      
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.025), handleMat);
      handle.position.set(0, -0.04, 0);
      group.add(handle);
      
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.2, 0.008), bladeMat);
      blade.position.set(0, 0.08, 0);
      group.add(blade);
    } else if (weapon.type === 'utility') {
      const grenadeMat = new THREE.MeshStandardMaterial({ color: 0x4a6a4a, roughness: 0.5 });
      const pinMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9 });
      
      const grenade = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), grenadeMat);
      group.add(grenade);
      
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), pinMat);
      pin.position.set(0.04, 0, 0);
      pin.rotation.z = Math.PI / 2;
      group.add(pin);
    }
    
    group.position.set(isScoping ? 0.08 : 0, isScoping ? -0.12 : -0.08, isScoping ? -0.25 : -0.15);
    group.rotation.set(isScoping ? -0.05 : 0, isScoping ? -0.15 : 0, 0);
    
    console.log('WeaponRenderer: Weapon built at position:', group.position);
    
  }, [weapon]);

  if (!weapon) return null;

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'fixed',
        bottom: -50,
        right: -50,
        width: '400px',
        height: '400px',
        pointerEvents: 'none',
        zIndex: 1000,
        outline: '1px solid red',
      }}
    />
  );
}
