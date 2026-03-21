# Archenemy - Requirements & Tracking

> ⚠️ Always check this file after every request to verify requirements are met

## Past Requests & Actions

| # | Request | Status | Date |
|---|---------|--------|------|
| 1 | Build FPS game with Three.js/React Three Fiber | ✅ Done | Initial |
| 2 | Add player controls (WASD, jump, sprint, crouch, slide) | ✅ Done | Initial |
| 3 | Add 4 weapons (AR-15, Glock, Knife, Frag Grenade) | ✅ Done | Initial |
| 4 | Create Arena map with center platform and cover objects | ✅ Done | Initial |
| 5 | Add target dummy (100 HP) for testing | ✅ Done | Initial |
| 6 | Set up git and GitHub remote | ✅ Done | Initial |
| 7 | Fix platform collision causing camera shake | ✅ Done | v1.0.1 |
| 8 | Fix dummy being invincible (bullet collision margin) | ✅ Done | v1.0.1 |
| 9 | Deploy to Vercel | ✅ Done | Today |
| 10 | Add request tracking/persistence | ✅ Done | Today |
| 11 | Move weapon renderer farther from corner, remove red frame | ✅ Done | Earlier |
| 12 | Remove whole weapon renderer from bottom right corner | ✅ Done | Today |
| 13 | Add grid texture to platforms | ✅ Done | Today |
| 14 | Add cooldown to sliding and jumping (can't repeat while holding key) | ✅ Done | Today |
| 15 | Deploy to barryhan.net (Vercel dashboard config needed) | 🔄 Pending | Today |

## Version History

### v1.0.1 (Current)
- Fix: Simplified platform collision logic to prevent camera shake
- Fix: Bullet collision now uses smaller margin (0.1) so bullets can hit dummy on platform
- Deploy: Vercel production deployment to https://archenemy-red.vercel.app

### v1.0.0
- Initial release with full FPS game
- 4 weapons: AR-15, Glock, Knife, Frag Grenade
- 3 maps: Arena, Warehouse, Courtyard
- Target dummy for testing
- Player controls: WASD, jump, sprint, crouch, slide

## GitHub
- Repository: https://github.com/Barry-Han/archenemy

## Vercel
- Production URL: https://archenemy-red.vercel.app
