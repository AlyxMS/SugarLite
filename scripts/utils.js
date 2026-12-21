import { sessionSave } from "./fetch.js";

export function getPassage(passageTitle) {
    if (CORE.passages.has(passageTitle)) return CORE.passages.get(passageTitle);
    return {
        title: passageTitle,
        tags: [],
        script: null,
        content: `Passage "${passageTitle}" not found.`,
        template: () => `Passage "${passageTitle}" not found.`
    };
}

const renderContext = {
    includeStack: [],
    scriptQueue: [],
    push(passage) {
        this.includeStack.push(passage.title);
        this.scriptQueue.push(passage);
        return this;
    },
    reset() {
        this.includeStack.length = 0;
        this.scriptQueue.length = 0;
        return this;
    }
};

export function renderPassage(passage, target) {
    renderContext.push(passage);
    const fragment = html(passage.template(V));
    const ev = new CustomEvent(":passage-render", { detail: { passage, fragment, target } });
    document.dispatchEvent(ev);
    target.replaceChildren(ev.detail.fragment);
    renderContext.scriptQueue.forEach(passage => {
        if (passage.script) {
            try {
                passage.script();
            } catch (err) {
                console.error(`Error executing script for passage ${passage.title}:`, err);
            }
        }
    });
    renderContext.reset();
}

export function include(passageTitle) {
    if (renderContext.includeStack.includes(passageTitle)) {
        console.error(`Circular inclusion of ${passageTitle}`, renderContext);
        return `! Circular inclusion of ${passageTitle} !`;
    }
    const passage = getPassage(passageTitle);
    renderContext.push(passage);
    const result = passage.template(V);
    renderContext.includeStack.pop();
    return result;
}

export function playPassage(passageTitle) {
    const passage = getPassage(passageTitle);
    CORE.State.passage = passageTitle;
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