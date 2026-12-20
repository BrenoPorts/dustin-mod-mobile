var mechanicSongs:Array<String> = ["perseverance", "avulsion", "broken-reality"];
var mechanicStages:Array<String> = ["sixbones"];

function postCreate() {
    if (!isMobile || !FlxG.save.data.mechanics) return;
    var songName:String = StringTools.replace(PlayState.SONG.meta.name.toLowerCase(), " ", "-");
    var stageName:String = PlayState.SONG.stage == null ? "" : PlayState.SONG.stage.toLowerCase();
    if (mechanicSongs.contains(songName) || mechanicStages.contains(stageName))
        PlayState.instance.addMechanicButton(["SPACE"]);
}
