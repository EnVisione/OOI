ItemEvents.modification(event => {
    event.modify('over_stars_content:the_one_ring', item => {
        item.attachCuriosCapability(
            CuriosJSCapabilityBuilder.create()
                .curioTick((slotContext, stack) => {
                    let entity = slotContext.entity();
                    
                    if (!entity) return;

                    entity.potionEffects.add('relics:confusion', 45, 0, true, false);
                    entity.potionEffects.add('irons_spellbooks:planar_sight', 45, 0, true, false);
                    entity.potionEffects.add('irons_spellbooks:true_invisibility', 45, 0, true, false);

                    if (Math.random() < 0.005) {
                        entity.playSound('minecraft:entity.warden.heartbeat', 1.0, 0.8);
                    }
                })
                .onUnequip((slotContext, oldStack, newStack) => { })
                .canEquip((slotContext, stack) => slotContext.identifier() === 'ring')
        );
    });
});