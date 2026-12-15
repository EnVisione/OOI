LootJS.modifiers(event => {
    event.addEntityModifier('armageddon_mod:zoranththe_forgotten_one')
        .addLoot('over_stars_content:the_one_ring')
        .addLoot('over_stars_content:nitros_journal')
        .addLoot(LootEntry.of('minecraft:paper').setName(Text.of("Scorched Delivery Order").color('gold')).addLore([
            Text.of("\"Deliver the First Forgery before the Coliseum flames wake. She is watching.\"").italic().color('gray')
        ]));
});
