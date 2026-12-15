ServerEvents.recipes(event => {

    event.remove({ output: 'irons_spellbooks:wizard_helmet' });

    event.remove({ output: 'irons_spellbooks:wizard_hat' });

    event.remove({ output: 'irons_spellbooks:wizard_chestplate' });

    event.remove({ output: 'irons_spellbooks:wizard_leggings' });

    event.remove({ output: 'irons_spellbooks:wizard_boots' });

    event.recipes.create.compacting('irons_spellbooks:wizard_helmet', [
        Item.of('irons_spellbooks:magic_cloth', 5),
        'minecraft:iron_helmet'
    ])
        .id('kubejs:compacting/wizard_helmet');
    
    event.recipes.create.compacting('irons_spellbooks:wizard_hat', [
        Item.of('irons_spellbooks:magic_cloth', 5),
        'minecraft:iron_helmet',
        'minecraft:stick'
    ])
        .id('kubejs:compacting/wizard_hat');
    
    event.recipes.create.compacting('irons_spellbooks:wizard_chestplate', [
        Item.of('irons_spellbooks:magic_cloth', 8),
        'minecraft:iron_chestplate'
    ])
        .id('kubejs:compacting/wizard_chestplate');

    event.recipes.create.compacting('irons_spellbooks:wizard_leggings', [
        Item.of('irons_spellbooks:magic_cloth', 7),
        'minecraft:iron_leggings'
    ])
        .id('kubejs:compacting/wizard_leggings');

    event.recipes.create.compacting('irons_spellbooks:wizard_boots', [
        Item.of('irons_spellbooks:magic_cloth', 4),
        'minecraft:iron_boots'
    ])
        .id('kubejs:compacting/wizard_boots');

    event.remove({ output: 'irons_spellbooks:gold_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:gold_spell_book', [
        Item.of('minecraft:gold_ingot', 2),
        Item.of('irons_spellbooks:arcane_essence', 2),
        'irons_spellbooks:hogskin',
        'irons_spellbooks:copper_spell_book',
        'irons_spellbooks:iron_spell_book',
        Fluid.of('create_enchantment_industry:experience', 10)
    ]).heated();

    event.remove({ output: 'irons_spellbooks:diamond_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:diamond_spell_book', [
        Item.of('minecraft:diamond', 2),
        Item.of('irons_spellbooks:magic_cloth', 2),
        Item.of('irons_spellbooks:hogskin', 2),
        'irons_spellbooks:gold_spell_book',
        Fluid.of('create_enchantment_industry:experience', 25)
    ]).heated();

    event.remove({ output: 'irons_spellbooks:netherite_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:netherite_spell_book', [
        Item.of('irons_spellbooks:magic_cloth', 2),
        Item.of('irons_spellbooks:blood_vial', 2),
        'irons_spellbooks:diamond_spell_book',
        'minecraft:netherite_ingot',
        'irons_spellbooks:lightning_bottle',
        Fluid.of('create_enchantment_industry:experience', 50)
    ]).superheated();

    event.remove({ output: 'irons_spellbooks:dragonskin_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:dragonskin_spell_book', [
        Item.of('minecraft:obsidian', 2),
        Item.of('irons_spellbooks:dragonskin', 2),
        'irons_spellbooks:netherite_spell_book',
        Fluid.of('create_enchantment_industry:experience', 100)
    ]).superheated();

    event.remove({ output: 'irons_spellbooks:druidic_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:druidic_spell_book', [
        Item.of('irons_spellbooks:magic_cloth', 2),
        'irons_spellbooks:netherite_spell_book',
        'minecraft:spore_blossom',
        'minecraft:amethyst_cluster',
        'minecraft:honey_bottle',
        'minecraft:glow_ink_sac',
        Fluid.of('create_enchantment_industry:experience', 100)
    ]).superheated();

    event.remove({ output: 'irons_spellbooks:ice_spell_book' });
    
    event.recipes.create.mixing('irons_spellbooks:ice_spell_book', [
        Item.of('irons_spellbooks:magic_cloth', 2),
        Item.of('irons_spellbooks:ice_venom_vial', 2),
        Item.of('irons_spellbooks:mithril_scrap', 2),
        'irons_spellbooks:netherite_spell_book',
        Fluid.of('create_enchantment_industry:experience', 100)
    ]).superheated();

    event.remove({ output: 'irons_spellbooks:netherite_mage_helmet' });

    event.remove({ output: 'irons_spellbooks:netherite_mage_chestplate' });

    event.remove({ output: 'irons_spellbooks:netherite_mage_leggings' });

    event.remove({ output: 'irons_spellbooks:netherite_mage_boots' });

    event.recipes.create.compacting('irons_spellbooks:netherite_mage_helmet', [
        'minecraft:netherite_ingot',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'minecraft:netherite_upgrade_smithing_template',
        'create:cinder_flour'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:netherite_mage_chestplate', [
        'minecraft:netherite_ingot',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'minecraft:netherite_upgrade_smithing_template',
        'create:cinder_flour'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:netherite_mage_leggings', [
        'minecraft:netherite_ingot',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'minecraft:netherite_upgrade_smithing_template',
        'create:cinder_flour'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:netherite_mage_boots', [
        'minecraft:netherite_ingot',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'minecraft:netherite_upgrade_smithing_template',
        'create:cinder_flour'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:pyromancer_helmet' });

    event.remove({ output: 'irons_spellbooks:pyromancer_chestplate' });

    event.remove({ output: 'irons_spellbooks:pyromancer_leggings' });

    event.remove({ output: 'irons_spellbooks:pyromancer_boots' });

    event.recipes.create.compacting('irons_spellbooks:pyromancer_helmet', [
        'irons_spellbooks:fire_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence',
        'create:rose_quartz'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:pyromancer_chestplate', [
        'irons_spellbooks:fire_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence',
        'create:rose_quartz'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:pyromancer_leggings', [
        'irons_spellbooks:fire_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence',
        'create:rose_quartz'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:pyromancer_boots', [
        'irons_spellbooks:fire_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence',
        'create:rose_quartz'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:electromancer_helmet' });

    event.remove({ output: 'irons_spellbooks:electromancer_chestplate' });

    event.remove({ output: 'irons_spellbooks:electromancer_leggings' });

    event.remove({ output: 'irons_spellbooks:electromancer_boots' });

    event.recipes.create.compacting('irons_spellbooks:electromancer_helmet', [
        'irons_spellbooks:lightning_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence',
        'create:electron_tube'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:electromancer_chestplate', [
        'irons_spellbooks:lightning_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence',
        'create:electron_tube'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:electromancer_leggings', [
        'irons_spellbooks:lightning_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence',
        'create:electron_tube'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:electromancer_boots', [
        'irons_spellbooks:lightning_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence',
        'create:electron_tube'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:archevoker_helmet' });
    event.remove({ output: 'irons_spellbooks:archevoker_chestplate' });
    event.remove({ output: 'irons_spellbooks:archevoker_leggings' });
    event.remove({ output: 'irons_spellbooks:archevoker_boots' });

    event.recipes.create.compacting('irons_spellbooks:archevoker_helmet', [
        'irons_spellbooks:evocation_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:archevoker_chestplate', [
        'irons_spellbooks:evocation_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:archevoker_leggings', [
        'irons_spellbooks:evocation_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:archevoker_boots', [
        'irons_spellbooks:evocation_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:cryomancer_helmet' });
    event.remove({ output: 'irons_spellbooks:cryomancer_chestplate' });
    event.remove({ output: 'irons_spellbooks:cryomancer_leggings' });
    event.remove({ output: 'irons_spellbooks:cryomancer_boots' });

    event.recipes.create.compacting('irons_spellbooks:cryomancer_helmet', [
        'irons_spellbooks:ice_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:cryomancer_chestplate', [
        'irons_spellbooks:ice_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:cryomancer_leggings', [
        'irons_spellbooks:ice_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:cryomancer_boots', [
        'irons_spellbooks:ice_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:shadowwalker_helmet' });
    event.remove({ output: 'irons_spellbooks:shadowwalker_chestplate' });
    event.remove({ output: 'irons_spellbooks:shadowwalker_leggings' });
    event.remove({ output: 'irons_spellbooks:shadowwalker_boots' });

    event.recipes.create.compacting('irons_spellbooks:shadowwalker_helmet', [
        'irons_spellbooks:ender_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence',
        'create:powdered_obsidian'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:shadowwalker_chestplate', [
        'irons_spellbooks:ender_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence',
        'create:powdered_obsidian'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:shadowwalker_leggings', [
        'irons_spellbooks:ender_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence',
        'create:powdered_obsidian'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:shadowwalker_boots', [
        'irons_spellbooks:ender_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence',
        'create:powdered_obsidian'
    ]).heated();

    event.remove({ output: 'irons_spellbooks:plagued_helmet' });
    event.remove({ output: 'irons_spellbooks:plagued_chestplate' });
    event.remove({ output: 'irons_spellbooks:plagued_leggings' });
    event.remove({ output: 'irons_spellbooks:plagued_boots' });

    event.recipes.create.compacting('irons_spellbooks:plagued_helmet', [
        'irons_spellbooks:nature_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_helmet'),
        'irons_spellbooks:arcane_essence',
        'create:tree_fertilizer'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:plagued_chestplate', [
        'irons_spellbooks:nature_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_chestplate'),
        'irons_spellbooks:arcane_essence',
        'create:tree_fertilizer'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:plagued_leggings', [
        'irons_spellbooks:nature_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_leggings'),
        'irons_spellbooks:arcane_essence',
        'create:tree_fertilizer'
    ]).heated();

    event.recipes.create.compacting('irons_spellbooks:plagued_boots', [
        'irons_spellbooks:nature_rune',
        Ingredient.of('#irons_spellbooks:wizard_base_boots'),
        'irons_spellbooks:arcane_essence',
        'create:tree_fertilizer'
    ]).heated();
});