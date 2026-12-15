// OOI Campaign Event Hooks: Witch Cauldron Inspection (OOI-140), Simply Swords Armageddon Gift (OOI-130),
// and Leviathan Indestructium Resistance & Village Return Finale (OOI-199, OOI-200, OOI-201).

BlockEvents.rightClicked(event => {
    const { item, block, player, level, server } = event;
    if (level.isClientSide()) return;

    const isCauldron = block.id === 'minecraft:cauldron' || block.id === 'minecraft:water_cauldron';
    if (!isCauldron || item.id !== 'over_stars_content:the_one_ring') return;

    const hasLegendaryInk = player.offHandItem.id === 'irons_spellbooks:legendary_ink' || player.inventory.count('irons_spellbooks:legendary_ink') > 0;
    if (!hasLegendaryInk) return;
    if (player.persistentData.getBoolean('ooiWitchInspected')) return;

    player.persistentData.putBoolean('ooiWitchInspected', true);
    server.runCommandSilent(`execute at ${player.username} run playsound minecraft:block.enchantment_table.use master @a ~ ~ ~ 1.0 0.9`);
    server.runCommandSilent(`execute as ${player.username} run ooi journal unlock 3`);
    server.runCommandSilent(`execute as ${player.username} run ooi ring tier 1`);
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

EntityEvents.death('cataclysm:the_leviathan', event => {
    const killer = event.source.actual;
    if (!killer || !killer.isPlayer()) return;

    const server = killer.server;
    server.runCommandSilent(`stage grant ${killer.username} progressivestages:leviathan_defeated`);
    server.runCommandSilent(`execute as ${killer.username} run ooi ring tier 3`);
    server.runCommandSilent(`execute as ${killer.username} run ooi journal unlock 8`);
    server.runCommandSilent('weather clear');
    killer.tell(Text.of('The storm breaks across the world. Return to the snow village — your journey ends where it began, yet another horizon waits.').color('gold'));
});
