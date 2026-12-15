PlayerEvents.loggedIn(event => {
    const player = event.player;
    const server = event.server;

    if (!player.persistentData.getBoolean('hasJoinedBefore')) {
        server.runCommandSilent('weather thunder');
        server.runCommandSilent('time set 18000');
        player.persistentData.putBoolean('hasJoinedBefore', true);
    }
});