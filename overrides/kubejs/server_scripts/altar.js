BlockEvents.rightClicked(event => {
    const { item, block, player, level, server } = event;
    if (level.isClientSide()) return;

    if (item.id === 'over_stars_content:the_one_ring' && block.id === 'cataclysm:altar_of_fire') {
        level.spawnLightning(block.x, block.y, block.z, true);

        server.scheduleInTicks(2, () => {
            player.tell(Text.of("The fire recoils. \"You brought me back to the flame that forged me—and still you believe I can burn.\"").italic().color('light_purple'));
            server.runCommandSilent(`execute at ${player.username} run playsound minecraft:item.totem.use master @a ~ ~ ~ 1.0 0.85`);
            level.spawnParticles('minecraft:sonic_boom', true, block.x + 0.5, block.y + 1.2, block.z + 0.5, 0.1, 0.1, 0.1, 1, 1.0);

            let dx = player.x - (block.x + 0.5);
            let dz = player.z - (block.z + 0.5);
            let mag = Math.sqrt(dx * dx + dz * dz);
            if (mag > 0) {
                player.setMotion(dx / mag * 0.8, 0.4, dz / mag * 0.8);
            }

            server.runCommandSilent(`damage ${player.username} 1 minecraft:magic`);
            server.runCommandSilent(`stage grant ${player.username} progressivestages:burning_coliseum_attempted`);
            server.runCommandSilent(`execute as ${player.username} run ooi journal unlock 8`);
            server.runCommandSilent(`execute as ${player.username} run ooi ring tier 2`);
            server.scheduleInTicks(40, () => {
                player.tell(Text.of("A distant resonance answers from the ancient oak groves—Telperion has stirred.").color('gold'));
            });
        });
    }
});
