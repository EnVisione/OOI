ServerEvents.recipes(event => {
    // 0. Remove native Epic Fight weapon recipes (combat relies on Simply Swords / Knight Quest / Over Stars)
    event.remove({
        mod: 'epicfight',
        output: /^epicfight:(bokken|uchigatana|glove|(wooden_|stone_|iron_|golden_|diamond_|netherite_)?(dagger|greatsword|longsword|spear|tachi))$/
    });

    // 1. Knight Quest Converted Mixing (Exclusive to Knight Quest)
    const targetMod = 'knightquest';

    const armorReplacements = {
        'minecraft:diamond_helmet': 'minecraft:netherite_helmet',
        'minecraft:diamond_chestplate': 'minecraft:netherite_chestplate',
        'minecraft:diamond_leggings': 'minecraft:netherite_leggings',
        'minecraft:diamond_boots': 'minecraft:netherite_boots'
    };

    event.forEachRecipe({ mod: targetMod }, recipe => {
        let rawIngredients = recipe.originalRecipeIngredients;
        let result = recipe.originalRecipeResult;

        if (!rawIngredients || !result || rawIngredients.isEmpty()) return;

        let cleanedIngredients = [];

        rawIngredients.forEach(ing => {
            if (!ing.isEmpty()) {
                let replaced = false;

                for (let diamondPiece in armorReplacements) {
                    if (ing.test(Item.of(diamondPiece))) {
                        cleanedIngredients.push(armorReplacements[diamondPiece]);
                        replaced = true;
                        break;
                    }
                }

                if (!replaced) {
                    cleanedIngredients.push(ing);
                }
            }
        });

        if (cleanedIngredients.length === 0 || cleanedIngredients.length > 6) return;

        event.recipes.create.mixing(result, cleanedIngredients)
            .heated()
            .id(`kubejs:converted_mixing/${recipe.getOrCreateId().getPath().replace('/', '_')}`);

        event.remove({ id: recipe.getOrCreateId() });
    });

    // 2. Iron Sheet Replacement for Vanilla Iron Armor AND Tools
    event.replaceInput(
        { output: /^minecraft:iron_(helmet|chestplate|leggings|boots|sword|pickaxe|axe|shovel|hoe)$/ },
        'minecraft:iron_ingot',
        'create:iron_sheet'
    );

    // 3. Heated Compacting for Vanilla Diamond Armor AND Tools
    const diamondGearRecipes = [
        // Armor
        { output: 'minecraft:diamond_helmet', base: 'minecraft:iron_helmet', diamonds: 5 },
        { output: 'minecraft:diamond_chestplate', base: 'minecraft:iron_chestplate', diamonds: 8 },
        { output: 'minecraft:diamond_leggings', base: 'minecraft:iron_leggings', diamonds: 7 },
        { output: 'minecraft:diamond_boots', base: 'minecraft:iron_boots', diamonds: 4 },
        // Tools & Weapons
        { output: 'minecraft:diamond_sword', base: 'minecraft:iron_sword', diamonds: 2 },
        { output: 'minecraft:diamond_pickaxe', base: 'minecraft:iron_pickaxe', diamonds: 3 },
        { output: 'minecraft:diamond_axe', base: 'minecraft:iron_axe', diamonds: 3 },
        { output: 'minecraft:diamond_shovel', base: 'minecraft:iron_shovel', diamonds: 1 },
        { output: 'minecraft:diamond_hoe', base: 'minecraft:iron_hoe', diamonds: 2 }
    ];

    diamondGearRecipes.forEach(piece => {
        // Remove crafting table recipe
        event.remove({ 
            type: 'minecraft:crafting_shaped', 
            output: piece.output 
        });

        // Add heated compacting recipe
        event.recipes.create.mixing(piece.output, [
            piece.base,
            Item.of('minecraft:diamond', piece.diamonds)
        ])
            .heated()
            .id(`kubejs:compacting/${piece.output.split(':')[1]}`);
    });

    // List of all Netherite gear items and their Diamond counterparts
    const netheriteGear = [
        // Armor
        { output: 'minecraft:netherite_helmet', base: 'minecraft:diamond_helmet' },
        { output: 'minecraft:netherite_chestplate', base: 'minecraft:diamond_chestplate' },
        { output: 'minecraft:netherite_leggings', base: 'minecraft:diamond_leggings' },
        { output: 'minecraft:netherite_boots', base: 'minecraft:diamond_boots' },
        // Tools & Weapons
        { output: 'minecraft:netherite_sword', base: 'minecraft:diamond_sword' },
        { output: 'minecraft:netherite_pickaxe', base: 'minecraft:diamond_pickaxe' },
        { output: 'minecraft:netherite_axe', base: 'minecraft:diamond_axe' },
        { output: 'minecraft:netherite_shovel', base: 'minecraft:diamond_shovel' },
        { output: 'minecraft:netherite_hoe', base: 'minecraft:diamond_hoe' }
    ];

    netheriteGear.forEach(item => {
        // 1. Remove the vanilla Smithing Table recipe
        event.remove({ 
            type: 'minecraft:smithing_transform', 
            output: item.output 
        });

        // 2. Add Superheated Compacting recipe
        event.recipes.create.compacting(item.output, [
            item.base,
            'minecraft:netherite_ingot',
            'minecraft:netherite_upgrade_smithing_template'
        ])
            .heated()
            .id(`kubejs:compacting/${item.output.split(':')[1]}_heated`);
    });
    // 1. Remove the standard crafting table recipe
    event.remove({ 
        type: 'minecraft:crafting_shaped', 
        output: 'knightlib:great_chalice' 
    });

    // 2. Hardcode it as a dedicated Mechanical Crafter recipe
    event.recipes.create.mechanical_crafting(
        'knightlib:great_chalice', 
        [
            'C C',
            'C C',
            'CCC'
        ], 
        {
            C: 'minecraft:copper_ingot'
        }
    ).id('kubejs:mechanical_crafting/great_chalice');
    
    // List of Elvenite armor pieces mapped to their Netherite base items
    const elveniteGear = [
        // Armor
        { output: 'armageddon_mod:elvenite_armor_helmet', tag: 'minecraft:head_armor', ingots: 5 },
        { output: 'armageddon_mod:elvenite_armor_chestplate', tag: 'minecraft:chest_armor', ingots: 8 },
        { output: 'armageddon_mod:elvenite_armor_leggings', tag: 'minecraft:leg_armor', ingots: 7 },
        { output: 'armageddon_mod:elvenite_armor_boots', tag: 'minecraft:foot_armor', ingots: 4 },
    ];

    elveniteGear.forEach(piece => {
        // 1. Remove original crafting recipe
        event.remove({ 
            type: 'minecraft:crafting_shaped', 
            output: piece.output 
        });

        // 2. Resolve items dynamically using JS array filtering on item IDs
        let validInputs = Ingredient.of(`#${piece.tag}`).itemIds.filter(id => id.startsWith('knightquest:'));

        // 3. Add Superheated Compacting recipe if items exist
        if (validInputs.length > 0) {
            event.recipes.create.mixing(piece.output, [
                Ingredient.of(validInputs),
                Item.of('armageddon_mod:elvenite_ingot', piece.ingots),
                Fluid.of('create_enchantment_industry:experience', 50)
            ])
                .superheated()
                .id(`kubejs:compacting/${piece.output.split(':')[1]}_superheated`);
        }
    });

    const elveniteTools = [
        { output: 'armageddon_mod:elvenite_sword', netherite: 'minecraft:netherite_sword', ingots: 2 },
        { output: 'armageddon_mod:elvenite_pickaxe', netherite: 'minecraft:netherite_pickaxe', ingots: 3 },
        { output: 'armageddon_mod:elvenite_axe', netherite: 'minecraft:netherite_axe', ingots: 3 },
        { output: 'armageddon_mod:elvenite_shovel', netherite: 'minecraft:netherite_shovel', ingots: 1 },
        { output: 'armageddon_mod:elvenite_hoe', netherite: 'minecraft:netherite_hoe', ingots: 2 },
        { output: 'armageddon_mod:elvenite_scythe', netherite: 'minecraft:netherite_hoe', ingots: 2 },
        { output: 'armageddon_mod:elvenite_throwing_dagger', netherite: 'armageddon_mod:netherite_throwing_dagger', ingots: 1 }
    ];

    elveniteTools.forEach(tool => {
        // 1. Remove standard shaped crafting
        event.remove({
            output: tool.output
        });

        // 2. Add Superheated Create Mixing recipe
        event.recipes.create.mixing(tool.output, [
            tool.netherite,
            Item.of('armageddon_mod:elvenite_ingot', tool.ingots),
            Fluid.of('create_enchantment_industry:experience', 50)
        ])
            .superheated()
            .id(`kubejs:mixing/${tool.output.split(':')[1]}_superheated`);
    });

    const voideriteGear = [
        // Armor
        { output: 'armageddon_mod:voiderite_armor_helmet', base: 'armageddon_mod:elvenite_armor_helmet', ingots: 5 },
        { output: 'armageddon_mod:voiderite_armor_chestplate', base: 'armageddon_mod:elvenite_armor_chestplate', ingots: 8 },
        { output: 'armageddon_mod:voiderite_armor_leggings', base: 'armageddon_mod:elvenite_armor_leggings', ingots: 7 },
        { output: 'armageddon_mod:voiderite_armor_boots', base: 'armageddon_mod:elvenite_armor_boots', ingots: 4 },
        // Tools & Weapons
        { output: 'armageddon_mod:voiderite_sword', base: 'armageddon_mod:elvenite_sword', ingots: 2 },
        { output: 'armageddon_mod:voiderite_pickaxe', base: 'armageddon_mod:elvenite_pickaxe', ingots: 3 },
        { output: 'armageddon_mod:voiderite_axe', base: 'armageddon_mod:elvenite_axe', ingots: 3 },
        { output: 'armageddon_mod:voiderite_shovel', base: 'armageddon_mod:elvenite_shovel', ingots: 1 },
        { output: 'armageddon_mod:voiderite_hoe', base: 'armageddon_mod:elvenite_hoe', ingots: 2 },
        { output: 'armageddon_mod:voiderite_scythe', base: 'armageddon_mod:elvenite_scythe', ingots: 2 },
        { output: 'armageddon_mod:voiderite_throwing_dagger', base: 'armageddon_mod:elvenite_throwing_dagger', ingots: 1 }
    ];

    voideriteGear.forEach(piece => {
        // 1. Remove original crafting table recipe
        event.remove({
            output: piece.output
        });

        // 2. Add Superheated Create Mixing recipe with Levitite Blend & Voiderite
        event.recipes.create.mixing(piece.output, [
            piece.base,
            Item.of('armageddon_mod:voiderite', piece.ingots),
            Fluid.of('aeronautics:levitite_blend', 1000)
        ])
            .superheated()
            .id(`kubejs:mixing/${piece.output.split(':')[1]}_superheated`);
    });

    const calamitousGear = [
        // Armor
        { output: 'armageddon_mod:calamitous_armor_helmet', base: 'armageddon_mod:voiderite_armor_helmet' },
        { output: 'armageddon_mod:calamitous_armor_chestplate', base: 'armageddon_mod:voiderite_armor_chestplate' },
        { output: 'armageddon_mod:calamitous_armor_leggings', base: 'armageddon_mod:voiderite_armor_leggings' },
        { output: 'armageddon_mod:calamitous_armor_boots', base: 'armageddon_mod:voiderite_armor_boots' }
    ];

    calamitousGear.forEach(piece => {
        // 1. Remove standard smithing table recipe
        event.remove({ 
            type: 'minecraft:smithing_transform', 
            output: piece.output 
        });

        // 2. Add Superheated Compacting recipe
        event.recipes.create.compacting(piece.output, [
            piece.base,
            'armageddon_mod:calamitous_core',
            'armageddon_mod:calamitous_smithing_template'
        ])
            .superheated()
            .id(`kubejs:compacting/${piece.output.split(':')[1]}_superheated`);
    });

   const bloodyGear = [
        // Armor (Upgraded from Calamitous)
        { output: 'armageddon_mod:bloody_armor_helmet', base: 'armageddon_mod:calamitous_armor_helmet', ingots: 5 },
        { output: 'armageddon_mod:bloody_armor_chestplate', base: 'armageddon_mod:calamitous_armor_chestplate', ingots: 8 },
        { output: 'armageddon_mod:bloody_armor_leggings', base: 'armageddon_mod:calamitous_armor_leggings', ingots: 7 },
        { output: 'armageddon_mod:bloody_armor_boots', base: 'armageddon_mod:calamitous_armor_boots', ingots: 4 },
        // Tools & Weapons (Upgraded directly from Voiderite)
        { output: 'armageddon_mod:bloody_sword', base: 'armageddon_mod:voiderite_sword', ingots: 2 },
        { output: 'armageddon_mod:bloody_pickaxe', base: 'armageddon_mod:voiderite_pickaxe', ingots: 3 },
        { output: 'armageddon_mod:bloody_axe', base: 'armageddon_mod:voiderite_axe', ingots: 3 },
        { output: 'armageddon_mod:bloody_shovel', base: 'armageddon_mod:voiderite_shovel', ingots: 1 },
        { output: 'armageddon_mod:bloody_hoe', base: 'armageddon_mod:voiderite_hoe', ingots: 2 },
        { output: 'armageddon_mod:bloody_scythe', base: 'armageddon_mod:voiderite_scythe', ingots: 2 },
        { output: 'armageddon_mod:bloody_throwing_dagger', base: 'armageddon_mod:voiderite_throwing_dagger', ingots: 1 }
    ];

    bloodyGear.forEach(piece => {
        // 1. Remove standard crafting/smithing recipes
        event.remove({ output: piece.output });

        // 2. Add Superheated Create Mixing recipe with scaled Bloody Ingots
        event.recipes.create.mixing(piece.output, [
            piece.base,
            Item.of('armageddon_mod:bloody_ingot', piece.ingots),
            Fluid.of('immersivepetroleum:kerosene', 250)
        ])
            .superheated()
            .id(`kubejs:mixing/${piece.output.split(':')[1]}_superheated`);
    });

    const helioniteGear = [
        // Armor
        { output: 'armageddon_mod:helionite_armor_helmet', base: 'armageddon_mod:bloody_armor_helmet', ingots: 5 },
        { output: 'armageddon_mod:helionite_armor_chestplate', base: 'armageddon_mod:bloody_armor_chestplate', ingots: 8 },
        { output: 'armageddon_mod:helionite_armor_leggings', base: 'armageddon_mod:bloody_armor_leggings', ingots: 7 },
        { output: 'armageddon_mod:helionite_armor_boots', base: 'armageddon_mod:bloody_armor_boots', ingots: 4 },
        // Tools & Weapons
        { output: 'armageddon_mod:helionite_sword', base: 'armageddon_mod:bloody_sword', ingots: 2 },
        { output: 'armageddon_mod:helionite_pickaxe', base: 'armageddon_mod:bloody_pickaxe', ingots: 3 },
        { output: 'armageddon_mod:helionite_axe', base: 'armageddon_mod:bloody_axe', ingots: 3 },
        { output: 'armageddon_mod:helionite_shovel', base: 'armageddon_mod:bloody_shovel', ingots: 1 },
        { output: 'armageddon_mod:helionite_hoe', base: 'armageddon_mod:bloody_hoe', ingots: 2 },
        { output: 'armageddon_mod:helionite_scythe', base: 'armageddon_mod:bloody_scythe', ingots: 2 },
        { output: 'armageddon_mod:helionite_throwing_dagger', base: 'armageddon_mod:bloody_throwing_dagger', ingots: 1 }
    ];

    helioniteGear.forEach(piece => {
        // 1. Remove existing recipes for the Helionite gear piece
        event.remove({ output: piece.output });

        // 2. Add Immersive Engineering Arc Furnace Recipe via custom JSON (1.21.1 IngredientWithSize schema)
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                {
                    count: 1,
                    id: piece.output
                }
            ],
            input: {
                item: piece.base
            },
            additives: [
                {
                    basePredicate: {
                        item: 'armageddon_mod:helionite_ingot'
                    },
                    count: piece.ingots
                },
                {
                    item: 'armageddon_mod:helionite_smithing_template'
                },
                {
                    item: 'immersivepetroleum:napalm_bucket'
                }
            ],
            secondaries: [
                {
                    chance: 1.0,
                    output: {
                        id: 'minecraft:bucket',
                        count: 1
                    }
                }
            ],
            energy: 102400,
            time: 400
        }).id(`kubejs:arc_furnace/${piece.output.split(':')[1]}`);
    });

    // Astral -> Helionite progression (OOI-204)
    event.recipes.create.mixing('armageddon_mod:helionite_ingot', [
        'voidscape:astral_crystal',
        'armageddon_mod:bloody_ingot',
        'armageddon_mod:elvenite_ingot',
        Fluid.of('over_stars_content:atomic_synthesiser', 250)
    ]).superheated().id('kubejs:mixing/astral_to_helionite');
});