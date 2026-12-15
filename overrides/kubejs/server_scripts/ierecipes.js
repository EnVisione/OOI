ServerEvents.recipes(event => {
    event.remove({ 
        type: 'immersiveengineering:alloy', 
        output: 'create:brass_ingot' 
    });
    event.remove({ 
        type: 'immersiveengineering:arc_furnace', 
        output: 'create:brass_ingot' 
    });
});

ServerEvents.recipes(event => {

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        
        input: { item: 'minecraft:echo_shard', count: 1 },

        additives: [
            { item: 'minecraft:netherite_scrap', count: 1 },
            { item: 'minecraft:gold_ingot', count: 1 },
            { item: 'minecraft:diamond', count: 1 },
            { item: 'create:brass_ingot', count: 1 },
            { tag: 'c:dusts/glowstone', count: 4 }, 
            { item: 'minecraft:blaze_powder', count: 1 }
        ],

        results: [
            { count: 1, id: 'over_stars_content:mithril_cataclysmite' }
        ],

        byproducts: [
            { 
                chance: 0.5, 
                output: { id: 'immersiveengineering:slag', count: 1 } 
            }
        ],

        time: 400,    
        energy: 51200 
        
    }).id('kubejs:arc_furnace/mithril_cataclysmite');

    event.remove({ output: 'immersiveengineering:treated_wood_horizontal' })

    event.recipes.create.mixing(Item.of('immersiveengineering:treated_wood_horizontal', 8), [
        'immersiveengineering:creosote_bucket',
        Ingredient.of('#minecraft:planks', 8)
    ]).heated();

    event.remove({ output: 'immersiveengineering:hemp_fabric' })

    event.recipes.create.compacting('immersiveengineering:hemp_fabric', [
        Ingredient.of('#c:rods/wooden'),
        Item.of('immersiveengineering:hemp_fiber', 8)
    ])

    event.remove({ output: 'immersiveengineering:cokebrick' })

    event.recipes.create.compacting(Item.of('immersiveengineering:cokebrick', 3), [
        Ingredient.of('#c:bricks', 4),
        Ingredient.of('#c:sandstone/blocks'),
        Item.of('create:pulp', 4)
    ]).heated();

    event.remove({ output: 'immersiveengineering:alloybrick' })

    event.recipes.create.compacting(Item.of('immersiveengineering:alloybrick', 2), [
        Ingredient.of('#c:bricks', 2),
        Ingredient.of('#c:sandstone/blocks', 2)
    ]).heated();

    event.remove({ output: 'immersiveengineering:blastbrick' })

    event.recipes.create.compacting(Item.of('immersiveengineering:blastbrick', 3), [
        'create:blaze_burner',
        Item.of('create:sturdy_sheet', 2),
        Item.of('minecraft:nether_brick', 4)
    ]).heated();
    
});