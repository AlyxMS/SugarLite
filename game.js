import { save, saveData, load, loadData, sessionLoad } from "./scripts/fetch.js";
import { classes } from "./scripts/json.js";
import { getPassage, playPassage, on } from "./scripts/utils.js";

globalThis.CORE = {
    classes,
    State: {
        passage: "Start",
        variables: {}
    }
};
globalThis.UTIL = {
    on,
    getPassage,
    playPassage,
    save,
    saveData,
    load,
    loadData
}
globalThis.V = CORE.State.variables;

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
    (await import("./scripts/interface.js")).default();
    //Display Passage
    if (!sessionLoad()) playPassage(CORE.metadata.start);
}

master().catch(err => console.error("Failed to initialize game:", err));