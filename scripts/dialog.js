import { print, getPassage, renderPassage } from "./utils.js";

export const Dialog = {
    loadPassage(passageTitle) {
        const passage = getPassage(passageTitle);
        renderPassage(passage, this.element);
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