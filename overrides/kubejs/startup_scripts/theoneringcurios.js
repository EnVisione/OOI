ItemEvents.modification(event => {
    event.modify('over_stars_content:the_one_ring', item => {
        item.attachCuriosCapability(
            CuriosJSCapabilityBuilder.create()
                .curioTick((slotContext, stack) => {
                    let entity = slotContext.entity();
                    if (!entity || entity.level.isClientSide()) return;

                    // Refresh server-side utility every 40 ticks without per-tick packet spam or boss-aggro wipe
                    if (entity.tickCount % 40 === 0) {
                        entity.potionEffects.add('minecraft:speed', 100, 0, true, false);
                        entity.potionEffects.add('minecraft:strength', 100, 0, true, false);
                        entity.potionEffects.add('irons_spellbooks:planar_sight', 100, 0, true, false);
                        entity.potionEffects.add('minecraft:night_vision', 280, 0, true, false);
                    }

                    // Subtle dual-edge paranoia / whispers (differs from Nitro's fake-ring description)
                    if (entity.tickCount % 20 === 0 && Math.random() < 0.06) {
                        entity.potionEffects.add('relics:confusion', 60, 0, true, false);
                        if (entity.server) {
                            entity.server.runCommandSilent(`execute in ${entity.level.dimension} positioned ${entity.x} ${entity.y} ${entity.z} run playsound minecraft:entity.warden.heartbeat player @a[distance=..8] ~ ~ ~ 0.85 0.8`);
                        }
                    }
                })
                .onUnequip((slotContext, oldStack, newStack) => { })
                .canEquip((slotContext, stack) => slotContext.identifier() === 'ring')
        );
    });
});
