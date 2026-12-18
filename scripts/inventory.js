import { classes } from "./json.js";

const itemDefs = new Map();

export class Inv {
    constructor(data) { this.inventory = data ?? []; }
    add(uid, amount = 1) {
        const existing = this.get(uid);
        if (existing) existing.amount += amount;
        else this.inventory.push(new Item(uid, amount));
        return this;
    }
    remove(uid, amount = Infinity) {
        const existing = this.get(uid);
        if (existing) {
            existing.amount -= amount;
            if (existing.amount <= 0) this.inventory.splice(this.inventory.indexOf(existing), 1);
        }
        return this;
    }
    get(uid) {
        return this.inventory.find(e => e.uid === uid);
    }
    static defItem(def) {
        const item = new Item(def);
        itemDefs.set(def.uid, def);
        return item;
    }
    static defItemCustom(def, customUID) {
        const uid = customUID ?? `${def.uid}#${++CORE.State.serial}`;
        CORE.State.itemDefs.set(uid, def);
        return new Item({ uid });
    }
    static getItem(uid) {
        return itemDefs.get(uid) ?? CORE.State.itemDefs.get(uid);
    }
    static gc(checkExist) {
        CORE.State.itemDefs.keys().forEach(uid => {
            if (!checkExist(uid)) CORE.State.itemDefs.delete(uid);
        });
    }
    get defs() { return itemDefs; }
}

classes.Inv = {
    name: "Inv",
    test: value => value instanceof Inv,
    serialize: value => value.inventory,
    revive: data => new Inv(data)
};

class Item {
    constructor(data) {
        this.uid = "newItem";
        this.amount = 1;
        Object.assign(this, data);
    }
    get def() { return Inv.getItem(this.uid); }
    get name() { return this.def.name ?? this.uid; }
}

classes.Item = {
    name: "Item",
    test: value => value instanceof Item,
    serialize: value => value,
    revive: data => new Item(data)
}