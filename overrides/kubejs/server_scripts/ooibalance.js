// Soft cross-class gear balance (OOI-129) and campaign survival cues (OOI-4 / OOI-8 / OOI-9).
// Keeps class switching playable while nudging Mages toward arcane vestments and Knights toward heavy plate.
const KNIGHT_HEAVY_ARMOR_MODS = ['knightquest', 'armageddon_mod'];
const MAGE_ROBE_ITEMS = new Set([
    'irons_spellbooks:wandering_magician_helmet',
    'irons_spellbooks:wandering_magician_chestplate',
    'irons_spellbooks:wandering_magician_leggings',
    'irons_spellbooks:wandering_magician_boots',
    'irons_spellbooks:pumpkin_helmet',
    'irons_spellbooks:pumpkin_chestplate',
    'irons_spellbooks:pumpkin_leggings',
    'irons_spellbooks:pumpkin_boots',
    'irons_spellbooks:pyromancer_helmet',
    'irons_spellbooks:pyromancer_chestplate',
    'irons_spellbooks:pyromancer_leggings',
    'irons_spellbooks:pyromancer_boots',
    'irons_spellbooks:electromancer_helmet',
    'irons_spellbooks:electromancer_chestplate',
    'irons_spellbooks:electromancer_leggings',
    'irons_spellbooks:electromancer_boots',
    'irons_spellbooks:archevoker_helmet',
    'irons_spellbooks:archevoker_chestplate',
    'irons_spellbooks:archevoker_leggings',
    'irons_spellbooks:archevoker_boots',
    'irons_spellbooks:cryomancer_helmet',
    'irons_spellbooks:cryomancer_chestplate',
    'irons_spellbooks:cryomancer_leggings',
    'irons_spellbooks:cryomancer_boots',
    'irons_spellbooks:shadowwalker_helmet',
    'irons_spellbooks:shadowwalker_chestplate',
    'irons_spellbooks:shadowwalker_leggings',
    'irons_spellbooks:shadowwalker_boots',
    'irons_spellbooks:plagued_helmet',
    'irons_spellbooks:plagued_chestplate',
    'irons_spellbooks:plagued_leggings',
    'irons_spellbooks:plagued_boots',
    'irons_spellbooks:netherite_mage_helmet',
    'irons_spellbooks:netherite_mage_chestplate',
    'irons_spellbooks:netherite_mage_leggings',
    'irons_spellbooks:netherite_mage_boots'
]);

PlayerEvents.tick(event => {
    const player = event.player;
    if (player.level.isClientSide()) return;
    if (event.server.tickCount % 60 !== 0) return;
    if (player.isCreative() || player.isSpectator()) return;

    let hasKnightHeavy = false;
    let hasMageRobes = false;
    for (const stack of player.armorSlots) {
        if (stack.isEmpty()) continue;
        const id = stack.id;
        const ns = id.split(':')[0];
        if (KNIGHT_HEAVY_ARMOR_MODS.indexOf(ns) !== -1) {
            hasKnightHeavy = true;
        } else if (MAGE_ROBE_ITEMS.has(id)) {
            hasMageRobes = true;
        }
    }

    const stages = player.stages;
    const isMage = stages.has('progressivestages:mage') || stages.has('mage');
    const isKnight = stages.has('progressivestages:knight') || stages.has('knight');

    if (isMage && !isKnight && hasKnightHeavy) {
        player.potionEffects.add('minecraft:mining_fatigue', 80, 0, true, false);
        player.potionEffects.add('minecraft:slowness', 80, 0, true, false);
        if (event.server.tickCount % 600 === 0) {
            player.displayClientMessage(Text.of('Heavy martial plate weighs down your arcane focus.').italic().color('gray'), true);
        }
    } else if (isKnight && !isMage && hasMageRobes) {
        player.potionEffects.add('minecraft:weakness', 80, 0, true, false);
        if (event.server.tickCount % 600 === 0) {
            player.displayClientMessage(Text.of('Light spellcaster vestments offer little poise for heavy combat.').italic().color('gray'), true);
        }
    }
});
