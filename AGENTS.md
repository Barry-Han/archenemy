# AGENTS.md - Development Guidelines for This Project

## Project Overview
This is a web-based multiplayer first-person shooter game similar to Roblox Rivals. The game runs in modern browsers (Chrome, Edge, Firefox, Safari) using keyboard and mouse controls.

## Technology Stack Recommendations

### Frontend
- **Three.js** or **Babylon.js** for 3D rendering
- **React** for UI overlay components
- **WebSocket** for real-time multiplayer communication

### Backend
- **Node.js** with **Express** for game server
- **Socket.io** for WebSocket connections
- Consider **Colyseus** or **Mirror** for game state synchronization

### Build Tools
- **Vite** for frontend development and bundling
- **TypeScript** strongly recommended for type safety

## Build/Lint/Test Commands

### When Using Vite + TypeScript
```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Run type checking
npm run typecheck

# Run a single test
npm test -- --testPathPattern=<test-name>
# or with Vitest:
npx vitest run <test-name>
```

### Single Test Execution Patterns
- **Jest**: `npm test -- --testNamePattern="specific test"`
- **Vitest**: `npx vitest run src/__tests__/specific.test.ts`
- **Playwright**: `npx playwright test tests/specific.spec.ts`

## Code Style Guidelines

### General Principles
- Keep code modular and component-based
- Use meaningful variable and function names
- Write self-documenting code; avoid unnecessary comments
- Follow the single responsibility principle

### TypeScript Conventions
- Use `interface` for object shapes, `type` for unions/alises
- Enable strict mode in tsconfig.json
- Avoid `any`; use `unknown` when type is uncertain
- Use generics for reusable components

### Naming Conventions
- **Variables/functions**: camelCase (`playerHealth`, `calculateDamage`)
- **Classes/Types**: PascalCase (`PlayerController`, `WeaponConfig`)
- **Constants**: SCREAMING_SNAKE_CASE (`MAX_AMMO`, `DEFAULT_HEALTH`)
- **Files**: kebab-case for components (`player-controller.ts`), PascalCase for classes

### Import Organization
```typescript
// 1. External libraries
import React from 'react';
import { Vector3 } from 'three';

// 2. Internal modules (absolute imports)
import { PlayerEntity } from '@entities/player';
import { useGameStore } from '@stores/game';

// 3. Relative imports (grouped by distance)
import { Weapon } from './weapon';
import { utils } from '../utils';
```

### Formatting
- Use **Prettier** for code formatting (2 spaces, semicolons)
- Maximum line length: 100 characters
- Use explicit return types for exported functions
- Destructuring preferred for object properties

### Error Handling
- Use try-catch for async operations with meaningful error messages
- Implement fallback UI states for network failures
- Log errors with context (include player ID, game state)
- Never expose sensitive data in error messages

### Game-Specific Guidelines

#### Performance
- Use object pooling for frequently created/destroyed objects (bullets, particles)
- Implement frustum culling for off-screen entities
- Use requestAnimationFrame for game loop
- Profile with Chrome DevTools regularly

#### Networking
- Implement client-side prediction for responsive movement
- Use delta compression for network updates
- Handle latency gracefully (interpolation)
- Validate all server-side game state

#### 3D Assets
- Use glTF/glb format for models
- Compress textures (WebP, basis for 3D)
- LOD (Level of Detail) for distant objects
- Bake lighting where possible

### Testing Guidelines
- Unit tests for utility functions and game logic
- Integration tests for game systems
- E2E tests with Playwright for critical flows
- Test multiplayer scenarios with multiple clients

### Git Conventions
- Use conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`
- Keep commits atomic and focused
- Write descriptive PR titles
- Include screenshots for UI changes

## Project Structure Suggestion
```
/src
  /client          # Frontend code
    /components   # UI React components
    /game         # Three.js/Babylon game code
      /entities   # Player, weapons, NPCs
      /systems    # Physics, input, networking
      /utils      # Math, helpers
    /hooks        # Custom React hooks
    /stores       # State management
  /server          # Backend code
    /handlers     # Socket event handlers
    /games        # Game room management
  /shared          # Shared types/constants
    /types        # TypeScript interfaces
    /constants    # Game constants
  /tests           # Test files
```

## Environment Variables
- Never commit secrets; use `.env` files
- Required variables:
  - `VITE_SERVER_URL` - Game server WebSocket URL
  - `VITE_API_URL` - REST API endpoint (if any)

## Accessibility
- Support keyboard navigation for UI
- Include screen reader labels for interactive elements
- Provide visual feedback beyond color alone
