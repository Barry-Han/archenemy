# FPS Game Basic Requirements

## Overview
Create a **web-based** fast‑paced multiplayer first-person shooter similar to Roblox Rivals. The game should run directly in a web browser without requiring downloads. The focus should be simple mechanics, quick matches, and competitive gunfights.

The game will be played on desktop browsers using keyboard and mouse controls.

## Core Gameplay
- Multiplayer FPS
- Players fight to eliminate opponents
- The player or team with the most eliminations wins
- Matches last about 5–10 minutes

## Players
Players must be able to:
- Walk
- Sprint
- Jump
- Crouch

Players have **100 health**.
When health reaches 0, the player dies and respawns after a few seconds.

## Weapons
Each player can carry **4 weapon slots**:

1. **Primary weapon** – main combat weapon (examples: assault rifle, shotgun, sniper)
2. **Secondary weapon** – backup weapon (example: pistol)
3. **Melee weapon** – close-range weapon (example: knife)
4. **Utility item** – tactical item (examples: grenade, flashbang, smoke)

Players can switch between these weapons during gameplay.

Each weapon should have:
- Damage
- Fire rate
- Reload time
- Ammo capacity

Utility items should have limited uses or a cooldown.

Players can reload weapons when ammo runs out.

## Shooting
The game needs:
- A shooting system
- Headshots that deal extra damage
- Hit markers when shots land

### Right Click / Secondary Action
Weapons may have a **secondary action triggered by right click**.

Possible behaviors:
- **Scoping / aiming down sights** for weapons like sniper rifles or some rifles
- **Special weapon abilities** depending on the weapon

Examples of special abilities:
- Charged shot
- Burst fire mode
- Alternate firing pattern

If a weapon does not have a special ability, right click should be used for **aiming or scoping** to improve accuracy.

## Maps
- Small maps designed for fast combat
- At least **3 maps**
- Maps should include cover and multiple paths

## User Interface
The UI style should be **modern, simple, and intuitive**. It should avoid clutter and allow players to understand important information quickly during gameplay.

A key design goal is to keep **as much of the screen clear as possible** so players can focus on the game environment and enemies.

Design guidelines:
- Minimal visual clutter
- Clean fonts and simple icons
- Clear contrast so information is easy to read
- Important information should be subtle and not dominate the screen
- Avoid filling the screen with unnecessary indicators

Players should see only essential information:
- Health bar
- Current weapon
- Ammo count
- Crosshair
- Score or kill count

The UI should remain small, lightweight, and positioned so that most of the screen is reserved for gameplay.

## Platform
- The game must run in a web browser
- Should work on modern browsers (Chrome, Edge, Firefox, Safari)
- Keyboard and mouse controls

## Multiplayer
The game must support online matches with multiple players.

## Goal
Build a simple, smooth, and competitive FPS game with quick matches and responsive shooting.

