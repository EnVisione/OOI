// OOI Campaign Event Hooks: Witch Cauldron Inspection (OOI-140), Simply Swords Armageddon Gift (OOI-130),
// Nitro's Journal progression unlocks (Ch 1-9), and Leviathan Indestructium Resistance & Finale (OOI-199, OOI-200, OOI-201).

function consumeInventoryItem(player, itemId) {
    if (player.offHandItem && !player.offHandItem.isEmpty() && player.offHandItem.id === itemId) {
        player.offHandItem.shrink(1);
        return true;
    }
    const inv = player.inventory;
    for (let i = 0; i < inv.containerSize; i++) {
        const stack = inv.getItem(i);
        if (!stack.isEmpty() && stack.id === itemId) {
            stack.shrink(1);
            return true;
        }
    }
    return false;
}

function grantRingTierAtLeast(server, player, targetTier) {
    if (!player) return;
    const prev = player.persistentData.getInt('ooiScriptMaxRingTier');
    if (prev < targetTier) {
        player.persistentData.putInt('ooiScriptMaxRingTier', targetTier);
        server.runCommandSilent(`execute as ${player.username} run ooi ring tier ${targetTier}`);
    }
}

function grantStageForce(server, player, stageId) {
    if (!player) return;
    server.runCommandSilent(`stage grant ${player.username} ${stageId}`);
    if (!player.stages.has(stageId)) {
        server.runCommandSilent(`stage grant ${player.username} ${stageId}`);
    }
}

function resolveCreditPlayers(entity, source) {
    const playersByUuid = {};
    const result = [];
    const addPlayer = p => {
        if (p && p.isPlayer && p.isPlayer()) {
            const key = String(p.uuid);
            if (!playersByUuid[key]) {
                playersByUuid[key] = true;
                result.push(p);
            }
        }
    };

    if (source) {
        const actual = source.actual;
        if (actual) {
            if (actual.isPlayer && actual.isPlayer()) {
                addPlayer(actual);
            } else if (actual.owner && actual.owner.isPlayer && actual.owner.isPlayer()) {
                addPlayer(actual.owner);
            }
        }
    }

    if (entity && entity.level && entity.level.players) {
        const maxDistSq = 96.0 * 96.0;
        for (const p of entity.level.players) {
            if (p.isAlive() && p.distanceToSqr(entity.x, entity.y, entity.z) <= maxDistSq) {
                addPlayer(p);
            }
        }
    }
    return result;
}

BlockEvents.rightClicked(event => {
    const { item, block, player, level, server } = event;
    if (level.isClientSide()) return;

    if (block.id !== 'minecraft:water_cauldron' || item.id !== 'over_stars_content:the_one_ring') return;

    const hasLegendaryInk = player.offHandItem.id === 'irons_spellbooks:legendary_ink' || player.inventory.count('irons_spellbooks:legendary_ink') > 0;
    if (!hasLegendaryInk) return;
    if (player.persistentData.getBoolean('ooiWitchInspected')) return;

    if (!consumeInventoryItem(player, 'irons_spellbooks:legendary_ink')) return;
    player.give('minecraft:glass_bottle');

    player.persistentData.putBoolean('ooiWitchInspected', true);
    server.runCommandSilent(`execute in ${level.dimension} positioned ${player.x} ${player.y} ${player.z} run playsound minecraft:block.enchantment_table.use master @a[distance=..32] ~ ~ ~ 1.0 0.9`);
    server.runCommandSilent(`execute as ${player.username} run ooi journal unlock 3`);
    grantRingTierAtLeast(server, player, 1);
    player.tell(Text.of("As legendary ink touches the cauldron steam, hidden engravings flare across the band: 'The Whisperer awaits beneath the emerald canopy.'").italic().color('light_purple'));
    event.cancel();
});

PlayerEvents.tick(event => {
    const { player, server } = event;
    if (player.level.isClientSide() || server.tickCount % 80 !== 0) return;
    if (player.persistentData.getBoolean('ooiArmageddonGift')) return;

    if (player.inventory.count('armageddon_mod:elvenite_ingot') <= 0) return;

    player.persistentData.putBoolean('ooiArmageddonGift', true);
    const isMage = player.stages.has('progressivestages:mage') || player.stages.has('mage');
    const giftId = isMage ? 'simplyswords:magiblade' : 'simplyswords:runic_katana';
    server.runCommandSilent(`give ${player.username} ${giftId} 1`);
    player.tell(Text.of('Your Armageddon resolve awakens an ancient Runic blade in your pack.').color('gold'));
});

EntityEvents.beforeHurt('cataclysm:the_leviathan', event => {
    const attacker = event.source.actual;
    if (!attacker || !attacker.isPlayer()) return;

    const heldId = attacker.mainHandItem.id;
    const hasIndestructiumWeapon = heldId.startsWith('over_stars_content:indestructium_');
    let armorPieces = 0;
    for (const slot of attacker.armorSlots) {
        if (!slot.isEmpty() && slot.id.startsWith('over_stars_content:indestructium_')) {
            armorPieces++;
        }
    }

    if (!hasIndestructiumWeapon && armorPieces < 2) {
        event.setDamage(Math.max(1.0, event.damage * 0.1));
        if (attacker.server.tickCount % 60 === 0) {
            attacker.displayClientMessage(Text.of("The Leviathan's abyssal scales repel ordinary steel — forge Indestructium to pierce its hide.").color('red'), true);
        }
    }
});

function unlockJournalChapters(server, player, flagName, chapters) {
    if (!player || player.persistentData.getBoolean(flagName)) return;
    player.persistentData.putBoolean(flagName, true);
    for (const ch of chapters) {
        server.runCommandSilent(`execute as ${player.username} run ooi journal unlock ${ch}`);
    }
}

PlayerEvents.inventoryChanged('over_stars_content:nitros_journal', event => {
    const { player, server } = event;
    if (player.level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh12', [1, 2]);
});

ItemEvents.rightClicked('over_stars_content:nitros_journal', event => {
    const { player, level, server } = event;
    if (level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh12', [1, 2]);
});

EntityEvents.death('armageddon_mod:zoranththe_forgotten_one', event => {
    const server = event.entity.server;
    if (!server) return;
    for (const p of resolveCreditPlayers(event.entity, event.source)) {
        unlockJournalChapters(server, p, 'ooiJournalCh12', [1, 2]);
    }
});

PlayerEvents.inventoryChanged('over_stars_content:the_ring_of_control', event => {
    const { player, server } = event;
    if (player.level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh4', [4]);
});

ItemEvents.rightClicked('over_stars_content:the_ring_of_control', event => {
    const { player, level, server } = event;
    if (level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh4', [4]);
});

PlayerEvents.inventoryChanged('over_stars_content:decimation', event => {
    const { player, server } = event;
    if (player.level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh5', [5]);
});

ItemEvents.rightClicked('over_stars_content:decimation', event => {
    const { player, level, server } = event;
    if (level.isClientSide()) return;
    unlockJournalChapters(server, player, 'ooiJournalCh5', [5]);
});

EntityEvents.beforeHurt('fdbosses:malkuth', event => {
    const attacker = event.source.actual;
    if (!attacker || !attacker.isPlayer()) return;
    unlockJournalChapters(attacker.server, attacker, 'ooiJournalCh6', [6]);
});

EntityEvents.death('fdbosses:malkuth', event => {
    const server = event.entity.server;
    if (!server) return;
    for (const p of resolveCreditPlayers(event.entity, event.source)) {
        unlockJournalChapters(server, p, 'ooiJournalCh7', [7]);
    }
});

EntityEvents.death('cataclysm:the_leviathan', event => {
    const server = event.entity.server;
    if (!server) return;
    const credited = resolveCreditPlayers(event.entity, event.source);
    if (credited.length === 0) return;

    for (const p of credited) {
        grantStageForce(server, p, 'progressivestages:leviathan_defeated');
        grantRingTierAtLeast(server, p, 3);
        unlockJournalChapters(server, p, 'ooiJournalCh9', [9]);
        p.tell(Text.of('The storm breaks across the world. Return to the snow village — your journey ends where it began, yet another horizon waits.').color('gold'));
    }
    server.runCommandSilent('weather clear');
});
