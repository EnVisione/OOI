BlockEvents.rightClicked(event => {
    const { item, block, player, level, server } = event;

    if (item.id === 'over_stars_content:the_one_ring' && block.id === 'cataclysm:altar_of_fire') {
        
        level.spawnLightning(block.x, block.y, block.z, true);

        server.scheduleInTicks(1, callback => {
            
            player.tell(Text.of("Did you really think a merely weak, altar of fire could destroy such a powerful item forged from the strongest elements barely known to exist, to the point where people spread rumours as if it is a myth?").bold().color('light_purple'));
            server.runCommandSilent(`execute at ${player.uuid} run playsound minecraft:item.totem.use master @a ~ ~ ~ 1.0 1.0`);
            level.spawnParticles('minecraft:sonic_boom', true, block.x + 0.5, block.y + 1.2, block.z + 0.5, 0.1, 0.1, 0.1, 1, 1.0);
            
            let dx = player.x - (block.x + 0.5);
            let dz = player.z - (block.z + 0.5);
            
            let mag = Math.sqrt(dx * dx + dz * dz);
            if (mag > 0) {
                player.setMotion(dx / mag * 0.8, 0.4, dz / mag * 0.8);
            }

            server.runCommandSilent(`damage ${player.uuid} 1 minecraft:generic_kill`);
        });
    }
});