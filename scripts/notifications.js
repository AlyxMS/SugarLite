import { print } from "./utils.js";

export const Note = {
    dismiss() {
        if (!this.element.classList.contains("dismissed") && !this.element.classList.contains("hidden")) this.element.classList.add("dismissed");
        return this;
    },
    push(content, type, duration) {
        this.messages.push({
            content,
            type,
            duration
        });
        return this.loadNext();
    },
    clear() {
        this.messages.length = 0;
        return this.dismiss();
    },
    loadNext() {
        if (this.messages.length && !this.busy) {
            this.busy = true;
            const message = this.messages.shift();
            const bar = document.getElementById("notification-bar");
            this.currentMessage = message;
            this.content.replaceChildren();
            this.element.classList.remove("warning", "error", "success");
            print(this.content, message.content);
            if (message.type) this.element.classList.add(message.type);
            if (message.duration) {
                setTimeout(() => { if (this.currentMessage === message) this.dismiss(); }, message.duration);
                let startTime;
                function step(timeStamp) {
                    startTime = startTime ?? timeStamp;
                    let elapsed = Math.min(timeStamp - startTime, message.duration);
                    bar.style.transform = `scaleX(${1 - (elapsed / message.duration)})`;
                    if (elapsed < message.duration) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            } else bar.style.transform = "scaleX(1)";
            requestAnimationFrame(() => this.element.classList.remove("hidden"));
        }
        return this;
    },
    init() {
        this.element.addEventListener("transitionend", ev => {
            if (ev.target !== this.element) return;
            if (!this.element.classList.contains("dismissed")) return;
            this.element.classList.add("hidden");
            this.element.classList.remove("dismissed");
            this.busy = false;
            requestAnimationFrame(() => this.loadNext());
        });
        this.element.addEventListener("click", () => this.dismiss());
    },
    get element() {
        return document.getElementById("notification");
    },
    get content() {
        return document.getElementById("notification-content");
    },
    messages: [],
    currentMessage: null,
    busy: false
};