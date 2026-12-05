export const classes = {
    Set: {
        name: "Set",
        test: value => value instanceof Set,
        serialize: value => [...value],
        revive: data => new Set(data)
    },
    Map: {
        name: "Map",
        test: value => value instanceof Map,
        serialize: value => [...value],
        revive: data => new Map(data)
    }
};

export function reviver(key, value) {
    if (value instanceof Object && value.__type && classes[value.__type]) {
        return classes[value.__type].revive(value.value);
    }
    return value;
}

export function replacer(key, value) {
    if (value instanceof Object) {
        for (const handler of Object.values(classes)) {
            if (handler.test(value)) {
                return {
                    __type: handler.name,
                    value: handler.serialize(value)
                };
            }
        }
    }
    return value;
}