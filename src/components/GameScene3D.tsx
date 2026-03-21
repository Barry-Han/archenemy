import { useRef, useEffect, useCallback, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sky, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../stores/game';
import { distance } from '../game/utils/math';
import type { Vec3, Player } from '../types';

const createGridTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  
  ctx.fillStyle = '#cccccc';
  ctx.fillRect(0, 0, 512, 512);
  
  ctx.strokeStyle = '#888888';
  ctx.lineWidth = 2;
  
  for (let i = 0; i <= 8; i++) {
    const pos = i * 64;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
};

interface KeyState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  jump: boolean;
  sprint: boolean;
  crouch: boolean;
  slide: boolean;
  shoot: boolean;
  scope: boolean;
  reload: boolean;
}

const GRAVITY = 30;
const WALK_SPEED = 12;
const SPRINT_SPEED = 18;
const SLIDE_SPEED = 15;
const JUMP_FORCE = 10;
const CROUCH_SPEED = 5;
const PLAYER_HEIGHT = 1.8;
const CROUCH_HEIGHT = 1.0;
const SLIDE_HEIGHT = 0.6;
const PLAYER_RADIUS = 0.4;

const DUMMY_ID = 'dummy-enemy';

export function GameScene3D() {
  const { camera, scene } = useThree();
  const { gameState, localPlayerId, updatePlayerPosition, updateAmmo, switchWeapon, shoot: storeShoot, respawnPlayer, addPlayer, updatePlayer } = useGameStore();
  
  const gridTexture = useMemo(() => createGridTexture(), []);
  
  const keys = useRef<KeyState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    sprint: false,
    crouch: false,
    slide: false,
    shoot: false,
    scope: false,
    reload: false,
  });
  
  const isMouseDown = useRef({ left: false, right: false });
  const velocity = useRef({ x: 0, y: 0, z: 0 });
  const isGrounded = useRef(true);
  const canShoot = useRef(true);
  const lastShootTime = useRef(0);
  const isReloading = useRef(false);
  const isSliding = useRef(false);
  const slideTimer = useRef(0);
  const slideCooldown = useRef(false);
  const jumpCooldown = useRef(false);
  const isReloadingGrenade = useRef(false);
  
  const localPlayer = localPlayerId ? gameState.players.get(localPlayerId) : null;
  const dummy = gameState.players.get(DUMMY_ID);
  const currentMap = gameState.map;

  useEffect(() => {
    if (gameState.status === 'playing' && !dummy) {
      const dummyPlayer: Player = {
        id: DUMMY_ID,
        name: 'DUMMY',
        position: { x: 0, y: 3.5, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        health: 100,
        maxHealth: 100,
        score: 0,
        kills: 0,
        deaths: 0,
        isGrounded: true,
        isSprinting: false,
        isCrouching: false,
        weaponSlots: [],
        currentWeaponIndex: 0,
        isAlive: true,
        respawnTimer: 0,
      };
      addPlayer(dummyPlayer);
    }
  }, [gameState.status, dummy, addPlayer]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      
      switch (e.code) {
        case 'KeyW': keys.current.forward = true; break;
        case 'KeyS': keys.current.backward = true; break;
        case 'KeyA': keys.current.left = true; break;
        case 'KeyD': keys.current.right = true; break;
        case 'Space': 
          if (!jumpCooldown.current && isGrounded.current && !isSliding.current) {
            velocity.current.y = JUMP_FORCE;
            isGrounded.current = false;
            jumpCooldown.current = true;
          }
          break;
        case 'ShiftLeft': keys.current.sprint = true; break;
        case 'KeyC': keys.current.crouch = true; break;
        case 'KeyQ': 
          if (!slideCooldown.current && !isSliding.current) {
            isSliding.current = true;
            keys.current.slide = true;
            slideTimer.current = 1.0;
            slideCooldown.current = true;
          }
          break;
        case 'KeyR': keys.current.reload = true; break;
        case 'Digit1': localPlayerId && switchWeapon(localPlayerId, 0); break;
        case 'Digit2': localPlayerId && switchWeapon(localPlayerId, 1); break;
        case 'Digit3': localPlayerId && switchWeapon(localPlayerId, 2); break;
        case 'Digit4': localPlayerId && switchWeapon(localPlayerId, 3); break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': keys.current.forward = false; break;
        case 'KeyS': keys.current.backward = false; break;
        case 'KeyA': keys.current.left = false; break;
        case 'KeyD': keys.current.right = false; break;
        case 'Space': 
          keys.current.jump = false; 
          break;
        case 'ShiftLeft': keys.current.sprint = false; break;
        case 'KeyC': keys.current.crouch = false; break;
        case 'KeyQ': 
          keys.current.slide = false; 
          break;
        case 'KeyR': keys.current.reload = false; break;
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) isMouseDown.current.left = true;
      if (e.button === 2) isMouseDown.current.right = true;
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) isMouseDown.current.left = false;
      if (e.button === 2) isMouseDown.current.right = false;
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [localPlayerId, switchWeapon]);

  const shootFn = useCallback((player: Player) => {
    console.log('shootFn called', player.weaponSlots[player.currentWeaponIndex]?.weapon?.type);
    const now = Date.now();
    const weapon = player.weaponSlots[player.currentWeaponIndex]?.weapon;
    
    console.log('weapon:', weapon);
    console.log('canShoot:', canShoot.current);
    console.log('isReloading:', isReloading.current);
    
    if (!weapon || !canShoot.current || isReloading.current) return;
    
    if (weapon.type === 'utility') {
      if (isReloadingGrenade.current || weapon.currentAmmo <= 0) return;
      
      isReloadingGrenade.current = true;
      const newAmmo = weapon.currentAmmo - 1;
      updateAmmo(player.id, player.currentWeaponIndex, newAmmo, weapon.reserveAmmo);
      
      const direction = new THREE.Vector3(0, 0, -1);
      direction.applyQuaternion(camera.quaternion);
      
      const position: Vec3 = {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      };
      
      createGrenade(position, { x: direction.x, y: direction.y + 0.2, z: direction.z }, weapon.damage, player.id);
      
      setTimeout(() => { isReloadingGrenade.current = false; }, weapon.fireRate);
      return;
    }
    
    if (weapon.type === 'melee') {
      console.log('Melee attack triggered', { dummy: !!dummy, isScoping: weapon.isScoping });
      if (now - lastShootTime.current < weapon.fireRate) return;
      
      lastShootTime.current = now;
      canShoot.current = false;
      setTimeout(() => { canShoot.current = true; }, weapon.fireRate);
      
      const position: Vec3 = {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      };
      
      console.log('Camera position:', position);
      console.log('Dummy position:', dummy?.position);
      
      if (dummy) {
        const dummyDir = {
          x: dummy.position.x - position.x,
          y: dummy.position.y - position.y,
          z: dummy.position.z - position.z,
        };
        const dummyDist = Math.sqrt(dummyDir.x ** 2 + dummyDir.y ** 2 + dummyDir.z ** 2);
        console.log('Dummy distance:', dummyDist);
        
        if (dummyDist < 5) {
          let damage = weapon.damage;
          
          if (weapon.isScoping) {
            const direction = new THREE.Vector3(0, 0, -1);
            direction.applyQuaternion(camera.quaternion);
            const dotProduct = direction.x * (dummyDir.x / dummyDist) + 
                              direction.y * (dummyDir.y / dummyDist) + 
                              direction.z * (dummyDir.z / dummyDist);
            if (dotProduct > 0.9) {
              damage = 100;
            }
          }
          
          const newHealth = Math.max(0, dummy.health - damage);
          updatePlayer(DUMMY_ID, { health: newHealth });
          
          if (newHealth <= 0) {
            setTimeout(() => {
              updatePlayer(DUMMY_ID, { 
                health: 100,
                position: { x: (Math.random() - 0.5) * 8, y: 3.5, z: (Math.random() - 0.5) * 8 },
              });
            }, 1000);
          }
          
          const hitMarker = document.querySelector('.hit-marker') as HTMLElement;
          if (hitMarker) {
            hitMarker.classList.add('active');
            setTimeout(() => hitMarker.classList.remove('active'), 150);
          }
        }
      }
      return;
    }
    
    if (weapon.currentAmmo <= 0) {
      keys.current.reload = true;
      return;
    }
    
    if (now - lastShootTime.current < weapon.fireRate) return;
    
    lastShootTime.current = now;
    canShoot.current = false;
    setTimeout(() => { canShoot.current = true; }, weapon.fireRate);
    
    const newAmmo = weapon.currentAmmo - 1;
    updateAmmo(player.id, player.currentWeaponIndex, newAmmo, weapon.reserveAmmo);
    
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(camera.quaternion);
    
    const spread = weapon.isScoping ? weapon.spread * 0.3 : weapon.spread;
    direction.x += (Math.random() - 0.5) * spread * 2;
    direction.y += (Math.random() - 0.5) * spread * 2;
    direction.z += (Math.random() - 0.5) * spread * 2;
    direction.normalize();
    
    const position: Vec3 = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
    };
    
    storeShoot(player.id, position, { x: direction.x, y: direction.y, z: direction.z });
    
    createBullet(position, { x: direction.x, y: direction.y, z: direction.z }, weapon.damage, player.id);
  }, [camera, storeShoot, updateAmmo, dummy]);

  const reloadFn = useCallback((player: Player) => {
    const weapon = player.weaponSlots[player.currentWeaponIndex]?.weapon;
    if (!weapon || isReloading.current) return;
    
    if (weapon.type === 'utility') {
      if (weapon.currentAmmo >= weapon.maxAmmo || weapon.reserveAmmo <= 0) return;
      
      isReloading.current = true;
      setTimeout(() => {
        if (weapon.reserveAmmo > 0 && weapon.currentAmmo < weapon.maxAmmo) {
          updateAmmo(player.id, player.currentWeaponIndex, weapon.currentAmmo + 1, weapon.reserveAmmo - 1);
        }
        isReloading.current = false;
      }, weapon.reloadTime);
      return;
    }
    
    if (weapon.currentAmmo === weapon.maxAmmo || weapon.reserveAmmo <= 0) return;
    
    isReloading.current = true;
    setTimeout(() => {
      const needed = weapon.maxAmmo - weapon.currentAmmo;
      const available = Math.min(needed, weapon.reserveAmmo);
      updateAmmo(player.id, player.currentWeaponIndex, weapon.currentAmmo + available, weapon.reserveAmmo - available);
      isReloading.current = false;
    }, weapon.reloadTime);
  }, [updateAmmo]);

  const checkCollisions = useCallback((position: Vec3, map: typeof currentMap, margin: number = PLAYER_RADIUS): boolean => {
    if (!map) return false;
    
    for (const obj of map.coverObjects) {
      const halfSize = { x: obj.size.x / 2, y: obj.size.y / 2, z: obj.size.z / 2 };
      if (
        position.x > obj.position.x - halfSize.x - margin &&
        position.x < obj.position.x + halfSize.x + margin &&
        position.y > obj.position.y - halfSize.y &&
        position.y < obj.position.y + halfSize.y + margin &&
        position.z > obj.position.z - halfSize.z - margin &&
        position.z < obj.position.z + halfSize.z + margin
      ) {
        return true;
      }
    }
    return false;
  }, [currentMap]);

  const bullets = useRef<{ mesh: THREE.Mesh; velocity: THREE.Vector3; damage: number; ownerId: string }[]>([]);
  const grenades = useRef<{ mesh: THREE.Mesh; velocity: THREE.Vector3; damage: number; ownerId: string; createdAt: number }[]>([]);

  const createBullet = (position: Vec3, direction: Vec3, damage: number, ownerId: string) => {
    const geometry = new THREE.SphereGeometry(0.02);
    const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, position.z);
    scene.add(mesh);
    
    bullets.current.push({
      mesh,
      velocity: new THREE.Vector3(direction.x * 80, direction.y * 80, direction.z * 80),
      damage,
      ownerId,
    });
  };

  const createGrenade = (position: Vec3, direction: Vec3, damage: number, ownerId: string) => {
    const geometry = new THREE.SphereGeometry(0.15);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, position.z);
    scene.add(mesh);
    
    grenades.current.push({
      mesh,
      velocity: new THREE.Vector3(direction.x * 20, direction.y * 20, direction.z * 20),
      damage,
      ownerId,
      createdAt: Date.now(),
    });
  };

  useFrame((_, delta) => {
    if (!localPlayer || !localPlayer.isAlive) {
      if (localPlayer?.respawnTimer && localPlayer.respawnTimer > 0) {
        const newTimer = localPlayer.respawnTimer - delta;
        useGameStore.getState().updatePlayer(localPlayerId!, { respawnTimer: newTimer });
        if (newTimer <= 0) {
          respawnPlayer(localPlayerId!);
        }
      }
      return;
    }

    const weapon = localPlayer.weaponSlots[localPlayer.currentWeaponIndex]?.weapon;
    
    if (weapon) {
      weapon.isScoping = isMouseDown.current.right && weapon.scopeEnabled;
    }

    if (keys.current.reload) {
      reloadFn(localPlayer);
      keys.current.reload = false;
    }

    if (isMouseDown.current.left && weapon?.type !== 'melee') {
      shootFn(localPlayer);
    }

    const persCamera = camera as THREE.PerspectiveCamera;

    if (isMouseDown.current.right && weapon?.scopeEnabled) {
      persCamera.fov = THREE.MathUtils.lerp(persCamera.fov, 40, 0.1);
    } else {
      persCamera.fov = THREE.MathUtils.lerp(persCamera.fov, 75, 0.1);
    }
    persCamera.updateProjectionMatrix();

    if (isSliding.current) {
      slideTimer.current -= delta;
      if (slideTimer.current <= 0) {
        isSliding.current = false;
        slideTimer.current = 0;
        slideCooldown.current = false;
      }
    }
    
    const speed = isSliding.current ? SLIDE_SPEED : (keys.current.sprint ? SPRINT_SPEED : (keys.current.crouch ? CROUCH_SPEED : WALK_SPEED));
    const height = isSliding.current ? SLIDE_HEIGHT : (keys.current.crouch ? CROUCH_HEIGHT : PLAYER_HEIGHT);
    
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0));
    
    let moveX = 0, moveZ = 0;
    if (keys.current.forward) { moveX += forward.x; moveZ += forward.z; }
    if (keys.current.backward) { moveX -= forward.x; moveZ -= forward.z; }
    if (keys.current.left) { moveX -= right.x; moveZ -= right.z; }
    if (keys.current.right) { moveX += right.x; moveZ += right.z; }
    
    if (moveX !== 0 || moveZ !== 0) {
      const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX = (moveX / len) * speed;
      moveZ = (moveZ / len) * speed;
    }
    
    velocity.current.x = moveX;
    velocity.current.z = moveZ;
    velocity.current.y -= GRAVITY * delta;
    
    let newX = localPlayer.position.x + velocity.current.x * delta;
    let newY = localPlayer.position.y + velocity.current.y * delta;
    let newZ = localPlayer.position.z + velocity.current.z * delta;
    
    velocity.current.y -= GRAVITY * delta;
    
    const isFalling = velocity.current.y < 0;
    let onPlatform = false;
    
    for (const obj of currentMap?.coverObjects || []) {
      const halfSize = { x: obj.size.x / 2, y: obj.size.y / 2, z: obj.size.z / 2 };
      
      const inX = newX > obj.position.x - halfSize.x - PLAYER_RADIUS && newX < obj.position.x + halfSize.x + PLAYER_RADIUS;
      const inZ = newZ > obj.position.z - halfSize.z - PLAYER_RADIUS && newZ < obj.position.z + halfSize.z + PLAYER_RADIUS;
      
      if (inX && inZ) {
        const platformTop = obj.position.y + halfSize.y;
        
        if (isFalling && newY >= platformTop && newY < platformTop + 1.0) {
          newY = platformTop + PLAYER_HEIGHT;
          velocity.current.y = 0;
          isGrounded.current = true;
          jumpCooldown.current = false;
          onPlatform = true;
        } else if (newY < obj.position.y + halfSize.y + PLAYER_HEIGHT && newY > obj.position.y - halfSize.y) {
          newY = localPlayer.position.y;
          velocity.current.y = 0;
        }
      }
    }
    
    if (!onPlatform && newY < height) {
      newY = height;
      velocity.current.y = 0;
      isGrounded.current = true;
      jumpCooldown.current = false;
    } else if (!onPlatform && !isFalling && newY > height + 0.5) {
      isGrounded.current = false;
    }
    
    const newPos: Vec3 = { x: newX, y: newY, z: newZ };
    
    if (!checkCollisions(newPos, currentMap)) {
      updatePlayerPosition(localPlayerId!, newPos, localPlayer.rotation);
    } else {
      const tryX: Vec3 = { x: newX, y: localPlayer.position.y, z: localPlayer.position.z };
      if (!checkCollisions(tryX, currentMap)) {
        updatePlayerPosition(localPlayerId!, tryX, localPlayer.rotation);
      } else {
        const tryZ: Vec3 = { x: localPlayer.position.x, y: localPlayer.position.y, z: newZ };
        if (!checkCollisions(tryZ, currentMap)) {
          updatePlayerPosition(localPlayerId!, tryZ, localPlayer.rotation);
        } else {
          velocity.current.x = 0;
          velocity.current.z = 0;
        }
      }
    }
    
    camera.position.set(newX, newY - 0.5, newZ);
    
    for (let i = bullets.current.length - 1; i >= 0; i--) {
      const bullet = bullets.current[i];
      bullet.mesh.position.addScaledVector(bullet.velocity, delta);
      
      const bulletPos: Vec3 = { x: bullet.mesh.position.x, y: bullet.mesh.position.y, z: bullet.mesh.position.z };
      
      if (bullet.mesh.position.y < 0 || distance(bulletPos, { x: 0, y: 0, z: 0 }) > 100) {
        scene.remove(bullet.mesh);
        bullets.current.splice(i, 1);
        continue;
      }
      
      if (checkCollisions(bulletPos, currentMap, 0.1)) {
        scene.remove(bullet.mesh);
        bullets.current.splice(i, 1);
        continue;
      }
      
      if (dummy && bullet.ownerId === localPlayerId) {
        const dist = distance(bulletPos, { x: dummy.position.x, y: dummy.position.y + 0.9, z: dummy.position.z });
        
        if (dist < 1.2) {
          const newHealth = Math.max(0, dummy.health - bullet.damage);
          updatePlayer(DUMMY_ID, { health: newHealth });
          
          if (newHealth <= 0) {
            setTimeout(() => {
              updatePlayer(DUMMY_ID, { 
                health: 100,
                position: { x: (Math.random() - 0.5) * 8, y: 3.5, z: (Math.random() - 0.5) * 8 },
              });
            }, 1000);
          }
          
          scene.remove(bullet.mesh);
          bullets.current.splice(i, 1);
          
          const hitMarker = document.querySelector('.hit-marker') as HTMLElement;
          if (hitMarker) {
            hitMarker.classList.add('active');
            setTimeout(() => hitMarker.classList.remove('active'), 150);
          }
        }
      }
    }
    
    for (let i = grenades.current.length - 1; i >= 0; i--) {
      const grenade = grenades.current[i];
      grenade.velocity.y -= GRAVITY * delta;
      grenade.mesh.position.addScaledVector(grenade.velocity, delta);
      
      const grenadePos: Vec3 = { x: grenade.mesh.position.x, y: grenade.mesh.position.y, z: grenade.mesh.position.z };
      
      if (grenade.mesh.position.y < 0.1 || Date.now() - grenade.createdAt > 3000) {
        if (dummy) {
          const dummyPos = dummy.position;
          const inX = grenadePos.x > dummyPos.x - 3 && grenadePos.x < dummyPos.x + 3;
          const inY = grenadePos.y > dummyPos.y && grenadePos.y < dummyPos.y + 3;
          const inZ = grenadePos.z > dummyPos.z - 3 && grenadePos.z < dummyPos.z + 3;
          
          if (inX && inY && inZ) {
            const newHealth = Math.max(0, dummy.health - grenade.damage);
            updatePlayer(DUMMY_ID, { health: newHealth });
            
            if (newHealth <= 0) {
              setTimeout(() => {
                updatePlayer(DUMMY_ID, { 
                  health: 100,
                  position: { x: (Math.random() - 0.5) * 8, y: 3.5, z: (Math.random() - 0.5) * 8 },
                });
              }, 1000);
            }
          }
        }
        
        scene.remove(grenade.mesh);
        grenades.current.splice(i, 1);
        continue;
      }
      
      if (checkCollisions(grenadePos, currentMap)) {
        grenade.velocity.set(0, 0, 0);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[50, 50, 25]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />
      <Sky sunPosition={[100, 20, 100]} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <fog attach="fog" args={['#0a0a0a', 20, 80]} />
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0d0d0d" />
      </mesh>
      
      <gridHelper args={[200, 100, 0x666666, 0x333333]} position={[0, 0.01, 0]} />
      
      {currentMap?.coverObjects.map((obj, i) => {
        const tex = gridTexture.clone();
        tex.repeat.set(obj.size.x / 16, obj.size.z / 16);
        const offsetX = ((obj.position.x - obj.size.x / 2) % 4 + 4) % 4 / 4;
        const offsetZ = ((obj.position.z - obj.size.z / 2) % 4 + 4) % 4 / 4;
        tex.offset.set(offsetX, offsetZ);
        
        const texSide = gridTexture.clone();
        texSide.repeat.set(obj.size.x / 16, obj.size.y / 16);
        texSide.offset.set(offsetX, 0);
        
        return (
          <mesh key={i} position={[obj.position.x, obj.position.y, obj.position.z]} castShadow receiveShadow>
            <boxGeometry args={[obj.size.x, obj.size.y, obj.size.z]} />
            <meshStandardMaterial map={tex} color="#cccccc" metalness={0.1} roughness={0.8} />
            <meshStandardMaterial map={texSide} color="#cccccc" metalness={0.1} roughness={0.8} />
            <meshStandardMaterial map={texSide} color="#cccccc" metalness={0.1} roughness={0.8} />
            <meshStandardMaterial map={texSide} color="#cccccc" metalness={0.1} roughness={0.8} />
            <meshStandardMaterial map={tex} color="#cccccc" metalness={0.1} roughness={0.8} />
            <meshStandardMaterial map={tex} color="#cccccc" metalness={0.1} roughness={0.8} />
          </mesh>
        );
      })}
      
      {dummy && (
        <group position={[dummy.position.x, dummy.position.y, dummy.position.z]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <capsuleGeometry args={[0.3, 1.2, 8, 16]} />
            <meshStandardMaterial color={dummy.health > 50 ? '#ff4444' : '#ff0000'} />
          </mesh>
          <mesh position={[0, 1.8, 0]} castShadow>
            <sphereGeometry args={[0.25]} />
            <meshStandardMaterial color="#ffccaa" />
          </mesh>
          <mesh position={[-0.1, 1.85, 0.2]}>
            <sphereGeometry args={[0.03]} />
            <meshBasicMaterial color="black" />
          </mesh>
          <mesh position={[0.1, 1.85, 0.2]}>
            <sphereGeometry args={[0.03]} />
            <meshBasicMaterial color="black" />
          </mesh>
          <mesh position={[0, 1.7, 0.22]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.15, 0.02, 0.05]} />
            <meshStandardMaterial color="#222222" />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <boxGeometry args={[0.1, 0.3, 0.1]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
          <Html position={[0, 2.5, 0]} center>
            <div style={{
              background: 'rgba(0,0,0,0.7)',
              color: dummy.health > 50 ? '#44ff44' : '#ff4444',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: 'bold',
              whiteSpace: 'nowrap',
              border: '1px solid #666',
            }}>
              {dummy.health} / 100
            </div>
          </Html>
        </group>
      )}
      
      <mesh position={[0, 50, 0]}>
        <pointLight intensity={0.5} distance={100} color="#ffffff" />
      </mesh>
    </>
  );
}
