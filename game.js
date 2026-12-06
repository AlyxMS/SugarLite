import { save, saveData, load, loadData, sessionLoad, getSaves, deleteSave } from "./scripts/fetch.js";
import { classes } from "./scripts/json.js";
import { getPassage, playPassage, select, on, print, html } from "./scripts/utils.js";
import { Dialog } from "./scripts/dialog.js";

globalThis.CORE = {
    classes,
    State: {
        passage: "Start",
        variables: {},
        metadata: {
            savename: "",
            version: "1.0"
        }
    },
    saves: []
};
globalThis.UTIL = {
    save,
    saveData,
    load,
    loadData,
    getSaves,
    deleteSave,
    getPassage,
    playPassage,
    select,
    on,
    print,
    html,
    Dialog
}
Object.defineProperty(globalThis, "V", { get() { return CORE.State.variables; } });

export async function master() {
    //Load Metadata
    CORE.metadata = await fetch("/api/meta").then(res => res.json());
    document.title = CORE.metadata.title;
    //Load Passages
    const passages = await fetch("/api/passages").then(res => res.json());
    CORE.passages = new Map(Object.entries(passages));
    //Load Scripts
    const passageScripts = await fetch("/api/passageScripts").then(res => res.json());
    const passageScriptsImported = await Promise.all(passageScripts.map(script => import(script.url)));
    passageScripts.forEach((script, index) => {
        if (CORE.passages.has(script.name)) CORE.passages.get(script.name).script = passageScriptsImported[index].default;
    });
    //Load Interface
    const storyInterface = await fetch("/api/interface").then(res => res.text());
    document.body.innerHTML = storyInterface;
    (await import("./data/interface.js")).default();
    //Display Passage
    if (!sessionLoad()) playPassage(CORE.metadata.start);
}

master().catch(err => console.error("Failed to initialize game:", err));