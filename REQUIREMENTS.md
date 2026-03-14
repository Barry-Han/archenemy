# Archenemy - FPS Game Requirements

## Project Overview
Web-based multiplayer first-person shooter similar to Roblox Rivals. Runs in modern browsers using keyboard and mouse controls.

## Core Features

### Player Controls
- **Movement**: WASD keys
  - W/S - Forward/Backward
  - A/D - Strafe Left/Right
- **Sprint**: SHIFT key
- **Jump**: SPACE key
- **Crouch**: C key
- **Slide**: Q key (1 second max duration, can trigger multiple times)
- **Look**: Mouse (PointerLockControls)

### Combat
- **Shoot**: Left mouse click
- **Scope**: Right mouse click (reduces FOV for precision)
- **Reload**: R key
- **Switch Weapons**: 1-4 keys

### Weapons (4 slots)
1. **Primary** - AR-15 (assault rifle)
   - Damage: 25, Fire Rate: 100ms, Reload: 2.5s, Ammo: 30/90
2. **Secondary** - Glock 19 (pistol)
   - Damage: 20, Fire Rate: 250ms, Reload: 1.8s, Ammo: 12/48
3. **Melee** - Knife
   - Damage: 35, Fire Rate: 600ms
4. **Utility** - Frag Grenade
   - Damage: 100, Cooldown: 800ms, Throws on R key

### Weapon Mechanics
- Bullets have small spread (0.02-0.03)
- Scope reduces spread by 70%
- Headshots deal 2x damage
- Hit markers on successful hits
- Bullets: small yellow spheres (radius 0.02)

### Health & Damage
- Player health: 100 HP
- Respawn: 3 seconds after death

### Maps

#### Arena (Primary Map)
- Center elevated platform (12x12)
- Side walls at edges
- Corner pillars
- Spawn areas at top/bottom with walls behind
- Grid floor for visibility

#### Warehouse & Courtyard
- Additional maps available

### Visual Design
- **Color Palette**: White and grey theme
  - Ground: Dark grey (#0d0d0d)
  - Grid: Grey lines (#666666, #333333)
  - Pillars: Light grey (#e0e0e0)
  - UI: Dark with red accents (#ff4444)
- **Dummy**: Red target for testing (100 HP)
- **Weapon**: 3D model rendered in bottom-right corner
- **Shadows**: Enabled on all objects
- **Fog**: Atmospheric depth (20-80 units)

### UI Elements
- **Crosshair**: White cross in center
- **Health Bar**: Bottom-left, green (red when low <30%)
- **Weapon Info**: Bottom-right showing name and ammo
- **Weapon Selector**: 4 slots with number keys
- **Scoreboard**: Top-right (kills/deaths)
- **Hit Marker**: White X that appears briefly on hit
- **Respawn Screen**: "YOU DIED" overlay with timer

### Technical Specifications
- **Rendering**: Three.js with React Three Fiber
- **Physics**: Custom collision detection for pillars/platforms
- **Platform detection**: Only snaps to platforms when falling (velocity.y < 0)
- **Player height**: 1.8 units (1.0 when crouching, 0.6 when sliding)

## Controls Summary
| Key | Action |
|-----|--------|
| W/S | Move Forward/Backward |
| A/D | Strafe Left/Right |
| SHIFT | Sprint |
| SPACE | Jump |
| C | Crouch |
| Q | Slide (1s max) |
| LEFT CLICK | Shoot |
| RIGHT CLICK | Scope |
| R | Reload / Throw Grenade |
| 1-4 | Switch Weapon |
| MOUSE | Look |

## Gameplay Loop
1. Click PLAY on start screen
2. Click to lock mouse for gameplay
3. Move and fight the dummy
4. Press ESC to unlock mouse
