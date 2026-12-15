ServerEvents.recipes(event => {
    event.remove({ type: 'immersiveengineering:alloy', output: 'create:brass_ingot' });
    event.remove({ type: 'immersiveengineering:arc_furnace', output: 'create:brass_ingot' });

    // Challenge 3: Tuffanite (mechanical crafting from Granite, Diorite, Tuff)
    event.recipes.create.mechanical_crafting('over_stars_content:tuffanite', [
        'GDT',
        'DTG',
        'TGD'
    ], {
        G: 'minecraft:granite',
        D: 'minecraft:diorite',
        T: 'minecraft:tuff'
    }).id('kubejs:mechanical_crafting/tuffanite');

    // Challenge 5: Atomic Synthesiser Fluid & Bucket (Energised Bread + Plant Oil + Levitite Blend)
    event.recipes.create.mixing(Fluid.of('over_stars_content:atomic_synthesiser', 500), [
        'over_stars_content:energised_bread',
        Fluid.of('immersiveengineering:plantoil', 500),
        Fluid.of('aeronautics:levitite_blend', 250)
    ]).superheated().id('kubejs:mixing/atomic_synthesiser');

    event.recipes.create.filling('over_stars_content:atomic_synthesiser_bucket', [
        'minecraft:bucket',
        Fluid.of('over_stars_content:atomic_synthesiser', 1000)
    ]).id('kubejs:filling/atomic_synthesiser_bucket');

    // Challenge 6: Protonic Catalyst (Tuffanite + Petcoke + Sulfur + Napalm + Atomic Synthesiser)
    event.recipes.create.mixing('over_stars_content:protonic_catalyst', [
        'over_stars_content:tuffanite',
        'immersivepetroleum:petcoke',
        'immersiveengineering:dust_sulfur',
        Fluid.of('immersivepetroleum:napalm', 250),
        Fluid.of('over_stars_content:atomic_synthesiser', 250)
    ]).superheated().id('kubejs:mixing/protonic_catalyst');

    // Charged Mithril (Mithril + Blaze / Lightning stabilization)
    event.recipes.create.mixing('over_stars_content:charged_mithril', [
        'irons_spellbooks:mithril_ingot',
        'minecraft:blaze_powder',
        'irons_spellbooks:lightning_rune',
        Fluid.of('over_stars_content:atomic_synthesiser', 250)
    ]).superheated().id('kubejs:mixing/charged_mithril');

    // Fuel progression: IE Diesel <-> IP Biodiesel + Super Diesel (+100% power)
    event.custom({
        type: 'immersiveengineering:refinery',
        catalyst: { item: 'immersivepetroleum:petcoke_dust' },
        input0: { amount: 10, tag: 'c:diesel' },
        input1: { amount: 10, tag: 'c:biodiesel' },
        result: { amount: 20, id: 'immersiveengineering:high_power_biodiesel' },
        energy: 160
    }).id('kubejs:refinery/super_diesel');

    event.remove({ id: 'immersiveengineering:generator_fuel/high_power_biodiesel' });
    event.custom({
        type: 'immersiveengineering:generator_fuel',
        burnTime: 550,
        fluidTag: 'c:high_power_biodiesel'
    }).id('kubejs:generator_fuel/super_diesel');

    // Challenge 5: Atomic Synthesiser 2x doubling loops (2x diesel, 2x biodiesel, 2x IE grits)
    event.recipes.create.mixing(Fluid.of('immersivepetroleum:diesel', 1000), [
        Fluid.of('immersivepetroleum:diesel', 500),
        Fluid.of('over_stars_content:atomic_synthesiser', 125)
    ]).heated().id('kubejs:mixing/double_diesel');

    event.recipes.create.mixing(Fluid.of('immersiveengineering:biodiesel', 1000), [
        Fluid.of('immersiveengineering:biodiesel', 500),
        Fluid.of('over_stars_content:atomic_synthesiser', 125)
    ]).heated().id('kubejs:mixing/double_biodiesel');

    const synthGritDoubles = [
        ['minecraft:raw_iron', 'immersiveengineering:dust_iron'],
        ['minecraft:raw_copper', 'immersiveengineering:dust_copper'],
        ['minecraft:raw_gold', 'immersiveengineering:dust_gold'],
        ['immersiveengineering:raw_aluminum', 'immersiveengineering:dust_aluminum'],
        ['immersiveengineering:raw_lead', 'immersiveengineering:dust_lead'],
        ['immersiveengineering:raw_silver', 'immersiveengineering:dust_silver'],
        ['immersiveengineering:raw_nickel', 'immersiveengineering:dust_nickel'],
        ['immersiveengineering:raw_uranium', 'immersiveengineering:dust_uranium']
    ];
    synthGritDoubles.forEach(([rawId, dustId]) => {
        event.recipes.create.mixing(Item.of(dustId, 2), [
            rawId,
            Fluid.of('over_stars_content:atomic_synthesiser', 100)
        ]).heated().id(`kubejs:mixing/double_${dustId.split(':')[1]}`);
    });

    // Five Foundries Half: Mithril Cataclysmite (replaces echo_shard placeholder)
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        input: { item: 'over_stars_content:charged_mithril', count: 1 },
        additives: [
            { item: 'cataclysm:witherite_ingot', count: 1 },
            { item: 'cataclysm:ignitium_ingot', count: 1 },
            { item: 'cataclysm:ancient_metal_ingot', count: 1 },
            { item: 'cataclysm:essence_of_the_storm', count: 1 },
            { item: 'cataclysm:cursium_ingot', count: 1 },
            { item: 'over_stars_content:protonic_catalyst', count: 1 }
        ],
        results: [
            { count: 1, id: 'over_stars_content:mithril_cataclysmite' }
        ],
        byproducts: [
            { chance: 0.5, output: { id: 'immersiveengineering:slag', count: 1 } }
        ],
        time: 400,
        energy: 51200
    }).id('kubejs:arc_furnace/mithril_cataclysmite');

    // Void/End/Lightning Half: Activated Obsidianite
    event.recipes.create.mixing('over_stars_content:activated_obsidianite', [
        'voidscape:voidic_crystal',
        'voidscape:astral_crystal',
        'voidscape:titanite_shard',
        'bosses_of_mass_destruction:obsidian_heart',
        'fdbosses:lightning_core',
        Item.of('minecraft:dragon_breath', 2)
    ]).superheated().id('kubejs:mixing/activated_obsidianite');

    // Final Fusion: Indestructium Ingot (Ancient Magic + Modern Engineering in IE Arc Furnace)
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        input: { item: 'over_stars_content:mithril_cataclysmite', count: 1 },
        additives: [
            { item: 'over_stars_content:activated_obsidianite', count: 1 },
            { item: 'over_stars_content:protonic_catalyst', count: 1 },
            { item: 'over_stars_content:atomic_synthesiser_bucket', count: 1 }
        ],
        results: [
            { count: 1, id: 'over_stars_content:indestructium_ingot' }
        ],
        byproducts: [
            { chance: 1.0, output: { id: 'minecraft:bucket', count: 1 } }
        ],
        time: 600,
        energy: 102400
    }).id('kubejs:arc_furnace/indestructium_ingot');

    // Indestructium Block & Uncrafting
    event.shaped('over_stars_content:indestructium_block', ['III', 'III', 'III'], {
        I: 'over_stars_content:indestructium_ingot'
    }).id('kubejs:shaped/indestructium_block');
    event.shapeless('9x over_stars_content:indestructium_ingot', ['over_stars_content:indestructium_block'])
        .id('kubejs:shapeless/indestructium_ingot_from_block');

    // Indestructium Armor, Tools & Paxel (Mechanical Crafting)
    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_helmet', [
        'III',
        'I I'
    ], { I: 'over_stars_content:indestructium_ingot' }).id('kubejs:mechanical_crafting/indestructium_helmet');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_chestplate', [
        'I I',
        'III',
        'III'
    ], { I: 'over_stars_content:indestructium_ingot' }).id('kubejs:mechanical_crafting/indestructium_chestplate');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_leggings', [
        'III',
        'I I',
        'I I'
    ], { I: 'over_stars_content:indestructium_ingot' }).id('kubejs:mechanical_crafting/indestructium_leggings');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_boots', [
        'I I',
        'I I'
    ], { I: 'over_stars_content:indestructium_ingot' }).id('kubejs:mechanical_crafting/indestructium_boots');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_sword', [
        ' I ',
        ' I ',
        ' S '
    ], { I: 'over_stars_content:indestructium_ingot', S: 'minecraft:netherite_sword' })
        .id('kubejs:mechanical_crafting/indestructium_sword');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_pickaxe', [
        'III',
        ' P ',
        ' S '
    ], { I: 'over_stars_content:indestructium_ingot', P: 'minecraft:netherite_pickaxe', S: 'minecraft:blaze_rod' })
        .id('kubejs:mechanical_crafting/indestructium_pickaxe');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_axe', [
        'II ',
        'IA ',
        ' S '
    ], { I: 'over_stars_content:indestructium_ingot', A: 'minecraft:netherite_axe', S: 'minecraft:blaze_rod' })
        .id('kubejs:mechanical_crafting/indestructium_axe');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_shovel', [
        ' I ',
        ' H ',
        ' S '
    ], { I: 'over_stars_content:indestructium_ingot', H: 'minecraft:netherite_shovel', S: 'minecraft:blaze_rod' })
        .id('kubejs:mechanical_crafting/indestructium_shovel');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_hoe', [
        'II ',
        ' H ',
        ' S '
    ], { I: 'over_stars_content:indestructium_ingot', H: 'minecraft:netherite_hoe', S: 'minecraft:blaze_rod' })
        .id('kubejs:mechanical_crafting/indestructium_hoe');

    event.recipes.create.mechanical_crafting('over_stars_content:indestructium_paxel', [
        'PAS',
        ' I ',
        ' B '
    ], {
        P: 'over_stars_content:indestructium_pickaxe',
        A: 'over_stars_content:indestructium_axe',
        S: 'over_stars_content:indestructium_shovel',
        I: 'over_stars_content:indestructium_ingot',
        B: 'minecraft:nether_star'
    }).id('kubejs:mechanical_crafting/indestructium_paxel');

    // Treated wood, hemp fabric, bricks (preserved from baseline)
    event.remove({ output: 'immersiveengineering:treated_wood_horizontal' });
    event.recipes.create.mixing(Item.of('immersiveengineering:treated_wood_horizontal', 8), [
        'immersiveengineering:creosote_bucket',
        Ingredient.of('#minecraft:planks', 8)
    ]).heated();

    event.remove({ output: 'immersiveengineering:hemp_fabric' });
    event.recipes.create.compacting('immersiveengineering:hemp_fabric', [
        Ingredient.of('#c:rods/wooden'),
        Item.of('immersiveengineering:hemp_fiber', 8)
    ]);

    event.remove({ output: 'immersiveengineering:cokebrick' });
    event.recipes.create.compacting(Item.of('immersiveengineering:cokebrick', 3), [
        Ingredient.of('#c:bricks', 4),
        Ingredient.of('#c:sandstone/blocks'),
        Item.of('create:pulp', 4)
    ]).heated();

    event.remove({ output: 'immersiveengineering:alloybrick' });
    event.recipes.create.compacting(Item.of('immersiveengineering:alloybrick', 2), [
        Ingredient.of('#c:bricks', 2),
        Ingredient.of('#c:sandstone/blocks', 2)
    ]).heated();

    event.remove({ output: 'immersiveengineering:blastbrick' });
    event.recipes.create.compacting(Item.of('immersiveengineering:blastbrick', 3), [
        'create:blaze_burner',
        Item.of('create:sturdy_sheet', 2),
        Item.of('minecraft:nether_brick', 4)
    ]).heated();
});
