import { classes } from "./json.js";

const itemDef = new Map();

export class Inv {
    constructor(data) { this.inventory = data ?? []; }
    add(itemOrUID, amount = 1) {
    }
    remove(itemOrUID, amount = Infinity) {
    }
    get(uid) {
        return this.inventory.find(e => e.uid === uid);
    }
    static defItem(def) {
        itemDef.set(def.uid, new Item(def));
    }
    static customItem(def, customUID) {
        return new Item({
            uid: customUID ?? def.uid + (++CORE.State.serial).toString(),
            custom: true,
            stackable: def.stackable,
            itemDef: def
        });
    }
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
        this.stackable = true;
        Object.assign(this, data);
    }
    get def() {
        if (!this.custom) return itemDef.get(this.uid);
        else return this.itemDef;
    }
    get name() { return this.def.name; }
}

classes.Item = {
    name: "Item",
    test: value => value instanceof Item,
    serialize: value => value,
    revive: data => new Item(data)
}