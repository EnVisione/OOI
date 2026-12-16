ServerEvents.recipes(event => {

    event.remove({ 
        type: 'create:mixing', 
        output: 'create:brass_ingot' 
    });

    event.recipes.create.mixing('over_stars_content:copper_alloy_mixture', [
        'minecraft:copper_ingot',
        'create:zinc_ingot',
        Fluid.of('create_enchantment_industry:experience', 2)
    ]).heated();

    event.recipes.create.compacting('3x create:brass_ingot', 'over_stars_content:copper_alloy_mixture')
        .heated()
        .id('kubejs:compacting/brass_ingot_alloy');

    event.remove({ 
        type: 'minecraft:crafting_shapeless', 
        output: 'create:dough' 
    });

    event.recipes.create.mixing('over_stars_content:energised_bread', [
        'create:dough',
        Fluid.of('create:tea', 20)
    ]).heated();

    // [Output Item, [Ingredients], Requires Heat (true/false)]
    const manualMixing = [
        ['create:deployer', ['create:electron_tube', 'create:brass_casing', 'minecraft:piston'], false],
        ['create:portable_storage_interface', ['create:andesite_casing', 'create:chute'], false],
        ['create:portable_fluid_interface', ['create:copper_casing', 'create:chute'], false],
        ['create:mechanical_drill', ['create:andesite_casing', Item.of('create:andesite_alloy', 3), 'minecraft:iron_ingot'], false],
        ['create:mechanical_saw', ['create:andesite_casing', Item.of('create:iron_sheet', 3), 'minecraft:iron_ingot'], false],
        ['create:redstone_contact', ['create:iron_sheet', Item.of('minecraft:cobblestone', 5), 'minecraft:redstone'], false],
        ['create:mechanical_harvester', ['create:andesite_casing', Item.of('create:andesite_alloy', 4), Item.of('create:iron_sheet', 2)], false],
        ['create:mechanical_plough', ['create:andesite_casing', Item.of('create:andesite_alloy', 3), Item.of('create:iron_sheet', 3)], false],
        ['create:mechanical_roller', ['create:andesite_casing', 'create:electron_tube', 'create:crushing_wheel'], false]
    ];

    manualMixing.forEach(([output, ingredients, heated]) => {
        // Remove standard recipe
        event.remove({ output: output });

        // Add Create Mixing recipe
        let recipe = event.recipes.create.mixing(output, ingredients);
        if (heated) recipe.heated();

        recipe.id(`kubejs:mixing/${output.split(':')[1]}`);
    });

    event.remove({ output: 'create:spout' })

    event.recipes.create.compacting('create:spout', [
        'create:copper_casing',
        'minecraft:dried_kelp'
    ])
    event.remove({ output: 'create:hose_pulley' })

    event.recipes.create.compacting('create:hose_pulley', [
        'create:copper_casing',
        'minecraft:dried_kelp_block',
        'simulated:rope_coupling'
    ])

    event.remove({ output: 'create:schematicannon' })

    event.recipes.create.mixing('create:schematicannon', [
        Item.of('minecraft:iron_block', 2),
        Ingredient.of('#minecraft:logs', 2),
        Item.of('minecraft:smooth_stone', 2),
        'minecraft:dispenser'
    ])

    event.remove({ output: 'create:packager' })

    event.recipes.create.compacting('create:packager', [
        Item.of('minecraft:iron_ingot', 4),
        'create:cardboard_block',
        Item.of('minecraft:redstone', 2)
    ])

    event.remove({ output: 'create:package_frogport' })

    event.recipes.create.compacting('create:package_frogport', [
        'minecraft:slime_ball',
        'create:item_vault',
        'create:andesite_alloy'
    ])

    event.remove({ output: 'create:steam_engine' })

    event.recipes.create.mixing('create:steam_engine', [
        'minecraft:copper_block',
        'create:golden_sheet',
        'create:andesite_alloy'
    ]).heated();

    event.remove({ output: 'create:weighted_ejector' })

    event.recipes.create.mixing('create:weighted_ejector', [
        'create:cogwheel',
        'create:depot',
        'create:golden_sheet'
    ])

    event.remove({ output: 'create:rope_pulley' })

    event.recipes.create.mixing('create:rope_pulley', [
        'simulated:rope_coupling',
        'create:iron_sheet',
        'create:andesite_casing'
    ])

    event.remove({ output: 'create:cart_assembler' })

    event.recipes.create.mixing('create:cart_assembler', [
        Ingredient.of('#minecraft:logs', 2),
        'minecraft:redstone',
        'create:andesite_alloy'
    ])

    const targetMods = ['simulated', 'aeronautics', 'offroad']
    const preChallenge2Unlocks = new Set([
        'simulated:rope_coupling',
        'simulated:red_portable_engine',
        'simulated:white_portable_engine',
        'simulated:physics_assembler',
        'simulated:steering_wheel',
        'simulated:white_symmetric_sail',
        'simulated:engine_assembly',
        'aeronautics:propeller_bearing',
        'aeronautics:andesite_propeller',
        'aeronautics:wooden_propeller',
        'aeronautics:white_envelope',
        'aeronautics:adjustable_burner'
    ])
    targetMods.forEach(modId => {
        event.forEachRecipe({ mod: modId, type: 'minecraft:crafting_shaped' }, recipe => {
        const result = recipe.originalRecipeResult
        if (preChallenge2Unlocks.has(result.id)) return
        const json = recipe.json

        if (json.has('pattern') && json.has('key')) {
            const pattern = JSON.parse(json.get('pattern').toString())
            const key = JSON.parse(json.get('key').toString())

            event.recipes.create.mechanical_crafting(
            result,
            pattern,
            key
            )
            event.remove({ id: recipe.getId() })
        }
        })

        event.forEachRecipe({ mod: modId, type: 'minecraft:crafting_shapeless' }, recipe => {
        const result = recipe.originalRecipeResult
        if (preChallenge2Unlocks.has(result.id)) return
        const json = recipe.json

        if (json.has('ingredients')) {
            const ingredients = JSON.parse(json.get('ingredients').toString())
            if (ingredients.length > 0 && ingredients.length <= 9) {
                const keys = {}
                const chars = []
                for (let idx = 0; idx < ingredients.length; idx++) {
                    const sym = String.fromCharCode(65 + idx)
                    keys[sym] = ingredients[idx]
                    chars.push(sym)
                }
                const rows = []
                for (let idx = 0; idx < chars.length; idx += 3) {
                    rows.push(chars.slice(idx, idx + 3).join(''))
                }
                const width = rows[0].length
                for (let r = 0; r < rows.length; r++) {
                    while (rows[r].length < width) {
                        rows[r] += ' '
                    }
                }
                event.recipes.create.mechanical_crafting(result, rows, keys)
                event.remove({ id: recipe.getId() })
            }
        }
        })
    })

    event.remove({ output: 'create:brass_hand' })

    event.recipes.create.mixing('create:brass_hand', [
        Item.of('create:brass_sheet', 4),
        'create:andesite_alloy'
    ]).heated();

    event.remove({ output: 'create:mechanical_arm' })

    event.recipes.create.mixing('create:mechanical_arm', [
        'create:brass_casing',
        Item.of('create:brass_sheet', 3),
        'create:precision_mechanism',
        'create:andesite_alloy'
    ]).heated();

    event.remove({ output: 'create:rotation_speed_controller' })

    event.recipes.create.mixing('create:rotation_speed_controller', [
        'create:precision_mechanism',
        'create:brass_casing'
    ]).heated();

    event.remove({ output: 'create:mechanical_crafter' })

    event.recipes.create.mixing(Item.of('create:mechanical_crafter', 3), [
        'minecraft:crafting_table',
        'create:brass_casing',
        'create:electron_tube'
    ]).heated();

    event.remove({ output: 'create:smart_chute' })

    event.recipes.create.compacting('create:smart_chute', [
        'create:brass_sheet',
        'create:chute',
        'create:electron_tube'
    ])

    event.remove({ output: 'create:clockwork_bearing' })

    event.recipes.create.compacting('create:clockwork_bearing', [
        Ingredient.of('#minecraft:wooden_slabs'),
        'create:brass_casing',
        'create:electron_tube'
    ])

    event.remove({ output: 'create:elevator_pulley' })

    event.recipes.create.compacting('create:elevator_pulley', [
        'create:iron_sheet',
        'simulated:rope_coupling',
        'create:brass_casing'
    ])

    event.remove({ output: 'create:sequenced_gearshift' })

    event.recipes.create.compacting('create:sequenced_gearshift', [
        'create:brass_casing',
        'create:cogwheel',
        'create:electron_tube'
    ])
});