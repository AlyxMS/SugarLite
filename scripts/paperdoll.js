import { classes } from "./json.js";

export class Layered {
    constructor(data) { this.data = data ?? {}; }
    static create(id, ratio, options = {}) {
        const data = {
            id,
            ratio,
            classes: options.classes ?? [],
            layers: options.layers ?? []
        };
        return new Layered(data);
    }
    addLayer(id, src, z = 0, options = {}) {
        const data = {
            id,
            src,
            z,
            classes: options.classes ?? [],
            position: options.position ?? false,
            transform: options.transform ?? false
        };
        this.data.layers.push(data);
        return this;
    }
    removeLayer(id) {
        const index = this.data.layers.findIndex(e => e.id === id);
        if (index !== -1) this.data.layers.splice(index, 1);
        return this;
    }
    get element() {
        const element = document.createElement("div");
        element.id = this.data.id;
        element.classList.add("layered-wrapper", ...this.data.classes);
        element.style.aspectRatio = this.data.ratio;
        element.append(...this.data.layers.map(layer => Layered.getLayerElement(layer)));
        return element;
    }
    static getLayerElement(layer) {
        const element = document.createElement("img");
        element.src = layer.src;
        element.style.zIndex = layer.z;
        element.classList.add("layered-layer", ...layer.classes);
        if (layer.position) {
            element.style.left = `${layer.position.x ?? 0}%`;
            element.style.top = `${layer.position.y ?? 0}%`;
        }
        if (layer.transform) {
            element.style.transform = `
            translate(${layer.transform.x ?? 0}%, ${layer.transform.y ?? 0}%) 
            scale(${layer.transform.scale ?? 1}) 
            rotate(${layer.transform.rotate ?? 0}deg)
            `;
        }
        return element;
    }
}

classes.Layered = {
    name: "Layered",
    test: value => value instanceof Layered,
    serialize: value => value.data,
    revive: data => new Layered(data)
};