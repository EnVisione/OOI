// Campaign & World Loot Injections:
// - OOI-145 / OOI-146: Abandoned Watchtower (towerloot) Decimation & Cursium War scrolls (fresh_towerloot untouched)
// - OOI-178: Organic Endrem Eyes across campaign bosses & ATi structures
// - OOI-203: Modded loot in ATi Structures chests

LootJS.lootTables(event => {
    const abandonedWatchtower = event.getLootTable('watchtower_building:chests/towerloot');
    abandonedWatchtower.createPool(pool => {
        pool.addEntry(LootEntry.of('over_stars_content:decimation'));
    });
    abandonedWatchtower.createPool(pool => {
        pool.addEntry(LootEntry.of('over_stars_content:cursium_war').withWeight(50));
        pool.addEntry(LootEntry.empty().withWeight(50));
    });

    event.getLootTable('fdbosses:entities/malkuth').createPool(pool => {
        pool.addEntry(LootEntry.of('over_stars_content:cursium_war'));
    });
    event.getLootTable('fdbosses:entities/malkuth').createPool(pool => {
        pool.addEntry(LootEntry.of('endrem:cold_eye'));
    });
    event.getLootTable('fdbosses:entities/geburah').createPool(pool => {
        pool.addEntry(LootEntry.of('endrem:corrupted_eye'));
    });
    event.getLootTable('fdbosses:entities/chesed').createPool(pool => {
        pool.addEntry(LootEntry.of('endrem:nether_eye'));
    });

    event.getLootTable('ati_structures:chests/armory').createPool(pool => {
        pool.addEntry(LootEntry.of('knightlib:great_essence').withWeight(35));
        pool.addEntry(LootEntry.of('endrem:rogue_eye').withWeight(15));
        pool.addEntry(LootEntry.empty().withWeight(50));
    });

    event.getLootTable('ati_structures:chests/library').createPool(pool => {
        pool.addEntry(LootEntry.of('irons_spellbooks:arcane_essence').withWeight(40));
        pool.addEntry(LootEntry.of('irons_spellbooks:common_ink').withWeight(25));
        pool.addEntry(LootEntry.of('endrem:magical_eye').withWeight(15));
        pool.addEntry(LootEntry.empty().withWeight(20));
    });

    event.getLootTable('ati_structures:chests/aqua').createPool(pool => {
        pool.addEntry(LootEntry.reference('artifacts:artifact').withWeight(25));
        pool.addEntry(LootEntry.of('endrem:guardian_eye').withWeight(15));
        pool.addEntry(LootEntry.empty().withWeight(60));
    });

    event.getLootTable('ati_structures:chests/minerals').createPool(pool => {
        pool.addEntry(LootEntry.of('create:andesite_alloy').withWeight(40));
        pool.addEntry(LootEntry.of('create:zinc_ingot').withWeight(30));
        pool.addEntry(LootEntry.of('endrem:old_eye').withWeight(12));
        pool.addEntry(LootEntry.empty().withWeight(18));
    });

    event.getLootTable('ati_structures:chests/potion_storage').createPool(pool => {
        pool.addEntry(LootEntry.of('irons_spellbooks:uncommon_ink').withWeight(30));
        pool.addEntry(LootEntry.of('endrem:witch_eye').withWeight(15));
        pool.addEntry(LootEntry.empty().withWeight(55));
    });

    event.getLootTable('whisperers_jungle_temple:entities/whisperer').createPool(pool => {
        pool.addEntry(LootEntry.of('over_stars_content:the_ring_of_control'));
    });
});
