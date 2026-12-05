import { sessionSave } from "./fetch.js";

export function getPassage(passageName) {
    if (CORE.passages.has(passageName)) return CORE.passages.get(passageName);
    return {
        name: passageName,
        tags: [],
        script: null,
        content: `Passage "${passageName}" not found.`
    };
}

export function playPassage(passageName) {
    const passage = getPassage(passageName);
    const mainElement = document.getElementById("main");
    mainElement.innerHTML = passage.content;
    CORE.State.passage = passageName;
    if (passage.script) {
        try { passage.script(); }
        catch (err) {
            console.error(`Error executing script for passage ${passageName}:`, err);
        }
    }
    sessionSave();
}

export function on(selection, callback, event = "click", options = {}) {
    let elements;
    if (options === true) options = { once: true };
    if (typeof selection === "string") elements = document.querySelectorAll(selection);
    else if (selection instanceof Node) elements = [selection];
    else if (selection instanceof NodeList || Array.isArray(selection)) elements = selection;
    else return console.warn("Invalid selection for UTIL.on", selection);
    elements.forEach(node => node.addEventListener(event, callback, options));
}