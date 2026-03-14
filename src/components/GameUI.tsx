import { useGameStore } from '../stores/game';

export function GameUI() {
  const { gameState, localPlayerId } = useGameStore();
  const localPlayer = localPlayerId ? gameState.players.get(localPlayerId) : null;
  
  if (!localPlayer) return null;
  
  const weapon = localPlayer.weaponSlots[localPlayer.currentWeaponIndex]?.weapon;
  const healthPercent = (localPlayer.health / localPlayer.maxHealth) * 100;
  const isLowHealth = healthPercent <= 30;

  return (
    <div className="ui-overlay">
      <div className="crosshair" />
      
      <div className="hit-marker" />
      
      <div className="score-board">
        <div className="score">
          KILLS: {localPlayer.kills} | DEATHS: {localPlayer.deaths}
        </div>
      </div>
      
      <div className="hud">
        <div className="health-bar">
          <div className="label">Health</div>
          <div className="value">{Math.ceil(localPlayer.health)}</div>
          <div className={`bar ${isLowHealth ? 'low' : ''}`} style={{ width: `${healthPercent}%` }} />
        </div>
        
        {weapon && (
          <div className="weapon-info">
            <div className="weapon-name">{weapon.name}</div>
            <div className="ammo">
              {weapon.type !== 'melee' && (
                <>
                  {weapon.currentAmmo}
                  <span className="total"> / {weapon.reserveAmmo}</span>
                </>
              )}
              {weapon.type === 'melee' && 'MELEE'}
              {weapon.type === 'utility' && weapon.currentAmmo}
            </div>
          </div>
        )}
      </div>
      
      <div className="weapon-selector">
        {localPlayer.weaponSlots.map((slot, index) => (
          <div
            key={index}
            className={`weapon-slot ${localPlayer.currentWeaponIndex === index ? 'active' : ''}`}
          >
            <span className="key">{index + 1}</span>
            {slot.weapon?.type === 'primary' && '🔫'}
            {slot.weapon?.type === 'secondary' && '🔫'}
            {slot.weapon?.type === 'melee' && '🔪'}
            {slot.weapon?.type === 'utility' && '💣'}
          </div>
        ))}
      </div>
      
      {!localPlayer.isAlive && (
        <div className="respawn-overlay">
          <div className="respawn-message">
            <h2>YOU DIED</h2>
            <p>Respawning in {Math.ceil(localPlayer.respawnTimer)}s...</p>
          </div>
        </div>
      )}
    </div>
  );
}
