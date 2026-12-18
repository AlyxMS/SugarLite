import { sessionSave } from "./fetch.js";

export function getPassage(passageName) {
    if (CORE.passages.has(passageName)) return CORE.passages.get(passageName);
    return {
        title: passageName,
        tags: [],
        script: null,
        content: `Passage "${passageName}" not found.`,
        template: () => `Passage "${passageName}" not found.`
    };
}

export function renderPassage(passage, target) {
    const fragment = html(passage.template(V));
    const ev = new CustomEvent(":passage-render", { detail: { passage, fragment, target } });
    document.dispatchEvent(ev);
    target.replaceChildren(ev.detail.fragment);
    if (passage.script) {
        try {
            passage.script();
        } catch (err) {
            console.error(`Error executing script for passage ${passage.title}:`, err);
        }
    }
}

export function playPassage(passageName) {
    const passage = getPassage(passageName);
    CORE.State.passage = passageName;
    renderPassage(passage, document.getElementById("main"));
    sessionSave();
}

export function select(selection) {
    let elements;
    if (typeof selection === "string") elements = document.querySelectorAll(selection);
    else if (selection instanceof Node) elements = [selection];
    else if (isList(selection)) elements = selection;
    else return console.warn("Invalid selection", selection);
    return elements;
};

export function on(selection, callback, event = "click", options = {}) {
    if (options === true) options = { once: true };
    select(selection)?.forEach(node => node.addEventListener(event, callback, options));
}

export function print(selection, content) {
    const targets = select(selection);

    if (!targets?.length) return console.log("No valid targets to print", content);
    const fragment = document.createDocumentFragment();

    if (content instanceof Node) fragment.append(content);
    else if (isList(content)) fragment.append(...content);
    else fragment.append(html(content));

    if (targets.length === 1) targets[0].append(fragment);
    else targets.forEach(node => node.append(fragment.cloneNode(true)));
}

function isList(list) {
    return list instanceof NodeList || list instanceof HTMLCollection || Array.isArray(list);
}

export function html(string) {
    return document.createRange().createContextualFragment(string);
}