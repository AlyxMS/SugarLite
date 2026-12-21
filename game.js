import { Save, sessionLoad } from "./scripts/fetch.js";
import { classes } from "./scripts/json.js";
import { getPassage, playPassage, select, on, print, html, include } from "./scripts/utils.js";
import { Dialog } from "./scripts/dialog.js";
import { Note } from "./scripts/notifications.js";
import { Layered } from "./scripts/paperdoll.js";
import { Inv } from "./scripts/inventory.js";
import { Quest } from "./scripts/quest.js";

globalThis.CORE = {
    classes,
    State: {
        passage: "Start",
        variables: {},
        metadata: {
            savename: "",
            version: "1.0"
        },
        serial: 0,
        itemDefs: new Map(),
        quests: new Map()
    },
    saves: [],
    static: {}
};
globalThis.U = {
    getPassage,
    playPassage,
    select,
    on,
    print,
    html,
    include,
    Save,
    Dialog,
    Note,
    Layered,
    Inv,
    Quest
}
Object.defineProperties(globalThis, {
    V: { get() { return CORE.State.variables; } },
    S: { get() { return CORE.static; } }
});

export async function master() {
    //Fetch Data
    console.time("Total");
    console.time("Fetching Data");
    const [metadata, passages, passageScripts, storyInterface, storyInterfaceScript] = await Promise.all([
        fetch("/api/meta").then(res => res.json()),
        fetch("/api/passages").then(res => res.json()),
        fetch("/api/passageScripts").then(res => res.json()),
        fetch("/api/interface").then(res => res.text()),
        import("./data/interface.js")
    ]);
    console.timeEnd("Fetching Data");
    console.time("Loading Data");
    // Metadata
    CORE.metadata = metadata;
    document.title = CORE.metadata.title;
    //Passage Templates
    Object.values(passages).forEach(passage => { passage.template = new Function("V", `return \`${passage.content}\`;`); });
    CORE.passages = new Map(Object.entries(passages));
    //Scripts
    const passageScriptsImported = await Promise.all(passageScripts.map(script => import(script.url)));
    passageScripts.forEach((script, index) => {
        if (CORE.passages.has(script.title)) CORE.passages.get(script.title).script = passageScriptsImported[index].default;
    });
    //Interface
    document.body.innerHTML = storyInterface;
    storyInterfaceScript.default();
    console.timeEnd("Loading Data");
    //Init
    console.time("Initialize");
    await import("./data/init.js");
    Note.init();
    console.timeEnd("Initialize");
    //Display Passage
    if (!sessionLoad()) playPassage(CORE.metadata.start);
    console.timeEnd("Total");
}

master().catch(err => console.error("Failed to initialize game:", err));