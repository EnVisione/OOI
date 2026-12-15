ServerEvents.recipes(event => {
    event.recipes.create.mixing('over_stars_content:charged_eye', [
        'biomeswevegone:firecracker_flower_bush',
        'minecraft:diamond',
        'minecraft:ender_eye',
        'knightlib:great_essence',
        'irons_spellbooks:lightning_rune',
        Fluid.of('irons_spellbooks:legendary_ink', 250)
    ]).heated();

    event.remove({ output: 'cataclysm:flame_eye' });
    event.recipes.create.mixing('cataclysm:flame_eye', [
        'minecraft:blaze_powder',
        'minecraft:netherite_scrap',
        'fdbosses:fire_and_ice_core',
        'biomeswevegone:skyris_log',
        'biomeswevegone:skyris_vine',
        'over_stars_content:charged_eye',
        Fluid.of('minecraft:lava', 1000)
    ]).heated();

    event.remove({ output: 'fdbosses:eye_of_malkuth' });
    event.recipes.create.compacting('fdbosses:eye_of_malkuth', [
        'minecraft:ender_eye',
        Item.of('minecraft:magma_block', 4),
        Item.of('minecraft:ice', 4),
    ]).heated();

    event.shaped('over_stars_content:village_contract_board', [
        'PPP',
        'SWS',
        'I I'
    ], {
        P: 'minecraft:paper',
        S: '#minecraft:planks',
        W: 'minecraft:ink_sac',
        I: 'minecraft:iron_ingot'
    });
});