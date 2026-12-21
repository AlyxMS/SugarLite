import { classes } from "./json.js";

const questHandlers = new Map();

export class Quest {
    constructor(data) { Object.assign(this, data); }
    static create(uid, handler, descriptor, options = {}) {
        questHandlers.set(uid, {
            uid,
            handler,
            descriptor,
        });
        const quest = new Quest({
            uid,
            stage: options.stage ?? 0,
            hidden: options.hidden ?? false,
            complete: options.complete ?? false,
            autoHandle: options.autoHandle ?? false
        });
        CORE.State.quests.set(uid, quest);
        return quest;
    }
    static get(uid) { return CORE.State.quests.get(uid); }
    static handleAll(force = false) {
        for (const uid of questHandlers.keys()) {
            const quest = Quest.get(uid);
            if ((quest.autoHandle || force) && !quest.complete) quest.handle();
        }
    }
    static getQuestsAll() {
        return [...questHandlers.keys()].map(uid => Quest.get(uid));
    }
    static getQuests() {
        return Quest.getQuestsAll().filter(quest => quest.active && !quest.hidden);
    }
    static getQuestsActive() {
        return Quest.getQuestsAll().filter(quest => quest.active);
    }
    static get handlers() {
        return questHandlers;
    }
    handle() {
        questHandlers.get(this.uid).handler(this);
        return this;
    }
    get description() {
        return questHandlers.get(this.uid).descriptor(this);
    }
    get active() {
        return this.stage > 0 && !this.complete;
    }
}

classes.Quest = {
    name: "Quest",
    test: value => value instanceof Quest,
    serialize: value => value,
    revive: data => new Quest(data)
};

document.addEventListener(":handleQuests", ev => Quest.handleAll());