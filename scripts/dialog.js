import { print, getPassage } from "./utils.js";

export const Dialog = {
    loadPassage(passageName) {
        const passage = getPassage(passageName);
        this.load(passage.content);
        if (passage.script) {
            try { passage.script(); }
            catch (err) {
                console.error(`Error executing script for passage ${passageName}:`, err);
            }
        }
        return this;
    },
    load(content) {
        return this.clear().append(content);
    },
    append(content) {
        print(this.element, content);
        return this;
    },
    open() {
        this.element.showModal();
        return this;
    },
    close() {
        this.element.close();
        return this;
    },
    clear() {
        this.element.replaceChildren();
        return this;
    },
    get element() {
        return document.getElementById("dialog");
    }
};