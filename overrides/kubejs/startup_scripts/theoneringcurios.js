ItemEvents.modification(event => {
    event.modify('over_stars_content:the_one_ring', item => {
        item.attachCuriosCapability(
            CuriosJSCapabilityBuilder.create()
                .curioTick((slotContext, stack) => {
                    let entity = slotContext.entity();
                    if (!entity) return;

                    // Genuine utility so players choose to wear it
                    entity.potionEffects.add('minecraft:speed', 45, 0, true, false);
                    entity.potionEffects.add('minecraft:strength', 45, 0, true, false);
                    entity.potionEffects.add('irons_spellbooks:planar_sight', 45, 0, true, false);
                    entity.potionEffects.add('irons_spellbooks:true_invisibility', 45, 0, true, false);

                    // Subtle dual-edge paranoia / whispers (differs from Nitro's fake-ring description)
                    if (Math.random() < 0.003) {
                        entity.potionEffects.add('relics:confusion', 60, 0, true, false);
                        entity.playSound('minecraft:entity.warden.heartbeat', 0.85, 0.8);
                    }
                })
                .onUnequip((slotContext, oldStack, newStack) => { })
                .canEquip((slotContext, stack) => slotContext.identifier() === 'ring')
        );
    });
});
