BlockEvents.rightClicked(event => {
    const { item, block, player, level, server } = event;
    if (level.isClientSide()) return;

    if (item.id === 'over_stars_content:the_one_ring' && block.id === 'cataclysm:altar_of_fire') {
        event.cancel();
        if (player.persistentData.getBoolean('ooiBurningColiseumAttempted')) {
            return;
        }
        const nowTick = server.tickCount;
        const nextAllowed = player.persistentData.getLong('ooiAltarNextTick');
        if (nowTick < nextAllowed) {
            return;
        }
        player.persistentData.putLong('ooiAltarNextTick', nowTick + 20);
        level.spawnLightning(block.x, block.y, block.z, true);

        const bx = block.x + 0.5;
        const by = block.y + 1.2;
        const bz = block.z + 0.5;
        const dimId = level.dimension;

        server.scheduleInTicks(2, () => {
            if (!player.isAlive() || player.hasDisconnected()) return;
            player.persistentData.putBoolean('ooiBurningColiseumAttempted', true);
            player.tell(Text.of("The fire recoils. \"You brought me back to the flame that forged me—and still you believe I can burn.\"").italic().color('light_purple'));
            server.runCommandSilent(`execute in ${dimId} positioned ${player.x} ${player.y} ${player.z} run playsound minecraft:item.totem.use master @a[distance=..32] ~ ~ ~ 1.0 0.85`);
            level.spawnParticles('minecraft:sonic_boom', true, bx, by, bz, 0.1, 0.1, 0.1, 1, 1.0);

            let dx = player.x - bx;
            let dz = player.z - bz;
            let mag = Math.sqrt(dx * dx + dz * dz);
            if (mag > 0.001) {
                player.setMotionX(dx / mag * 0.8);
                player.setMotionY(0.4);
                player.setMotionZ(dz / mag * 0.8);
                player.hurtMarked = true;
            }

            server.runCommandSilent(`damage ${player.username} 1 minecraft:magic`);
            server.runCommandSilent(`stage grant ${player.username} progressivestages:burning_coliseum_attempted`);
            if (!player.stages.has('progressivestages:burning_coliseum_attempted')) {
                server.runCommandSilent(`stage grant ${player.username} progressivestages:burning_coliseum_attempted`);
            }
            server.runCommandSilent(`execute as ${player.username} run ooi journal unlock 8`);
            if (player.persistentData.getInt('ooiScriptMaxRingTier') < 2) {
                player.persistentData.putInt('ooiScriptMaxRingTier', 2);
                server.runCommandSilent(`execute as ${player.username} run ooi ring tier 2`);
            }
            server.scheduleInTicks(40, () => {
                if (!player.isAlive() || player.hasDisconnected()) return;
                player.tell(Text.of("A distant resonance answers from the ancient oak groves—Telperion has stirred.").color('gold'));
            });
        });
    }
});
