import { classes } from "./json.js";

const itemDefs = new Map();

export class Inv {
    constructor(data) { this.inventory = data ?? []; }
    static create(...items) {
        return new Inv(items.map(item => new Item(item)));
    }
    add(uid, amount = 1) {
        if (amount <= 0) return this;
        const existing = this.get(uid);
        if (existing) existing.amount += amount;
        else this.inventory.push(new Item({ uid, amount }));
        return this;
    }
    remove(uid, amount = Infinity) {
        if (amount <= 0) return this;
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
    count(uid) {
        return this.get(uid)?.amount ?? 0;
    }
    xfer(target, uid, amount = 1) {
        if (!(target instanceof Inv)) throw new Error("Xfer target is not an inventory", { cause: target });
        amount = Math.max(Math.min(this.count(uid), amount), 0);
        this.remove(uid, amount);
        target.add(uid, amount);
        return new Item({ uid, amount });
    }
    static defItem(def) {
        itemDefs.set(def.uid, def);
        return new Item({ uid: def.uid });
    }
    static defItemCustom(def, customUID) {
        const uid = customUID ?? `${def.uid}#${++CORE.State.serial}`;
        CORE.State.itemDefs.set(uid, { ...def, uid });
        return new Item({ uid });
    }
    static getItem(uid) {
        return itemDefs.get(uid) ?? CORE.State.itemDefs.get(uid);
    }
    static gc(checkExist) {
        for (const uid of CORE.State.itemDefs.keys()) {
            if (!checkExist(uid)) CORE.State.itemDefs.delete(uid);
        }
    }
    static get defs() { return itemDefs; }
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
    get name() { return this.def?.name ?? this.uid; }
}

classes.Item = {
    name: "Item",
    test: value => value instanceof Item,
    serialize: value => ({ ...value }),
    revive: data => new Item(data)
};