PlayerEvents.loggedIn(event => {
    const { player, server } = event;

    if (!player.persistentData.getBoolean('hasJoinedBefore')) {
        server.runCommandSilent('weather thunder');
        server.runCommandSilent('time set 18000');
        player.persistentData.putBoolean('hasJoinedBefore', true);
        player.persistentData.putLong('ooiFirstJoinTick', server.tickCount);

        server.scheduleInTicks(20, () => {
            if (!player.isAlive()) return;
            player.tell(Text.of('A relentless blizzard howls across the wastes. Find shelter at the village ahead before the freezing night claims you.').italic().color('aqua'));
            server.runCommandSilent(`title ${player.username} actionbar {"text":"Seek shelter in the snow village — the storm is rising.","color":"aqua"}`);
            server.runCommandSilent(`execute at ${player.username} run playsound minecraft:entity.lightning_bolt.thunder weather ${player.username} ~ ~ ~ 0.6 0.8`);
        });

        // Opening arrival prompt / cutscene hook (WaterMedia cutscene item or Nitro's Journal orientation)
        server.scheduleInTicks(100, () => {
            if (!player.isAlive()) return;
            player.tell(Text.of("The village chief awaits near the hearth. Open your quest log or ask about the storm to begin Chapter I.").color('gold'));
        });
    }
});
