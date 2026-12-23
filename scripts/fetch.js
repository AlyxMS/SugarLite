import { reviver, replacer } from "./json.js";
import { playPassage } from "./utils.js";

export async function saveData(gameData, slot, savename) {
    const saveData = { ...gameData, metadata: { ...gameData.metadata, savename } };
    const response = await fetch(`/api/save/${slot}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(saveData, replacer, "\t")
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result.success;
}

export async function save(slot, savename = "Autosave") {
    if (!slot) {
        const saves = (await getSaves()).map(metadata => metadata.filename);
        let i = 1;
        while (saves.includes(i.toString())) i++;
        slot = i;
    }
    return await saveData(CORE.State, slot, savename);
}

export function loadData(gameData) {
    CORE.State = gameData;
    playPassage(CORE.State.passage);
}

export async function load(slot) {
    const response = await fetch(`/api/save/${slot}`);
    if (!response.ok) throw new Error("Failed to load save");
    const gameData = JSON.parse(await response.text(), reviver);
    loadData(gameData);
}

export async function deleteSave(slot) {
    const response = await fetch(`/api/save/${slot}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result.success;
}

export async function getSaves(metadata = true) {
    const request = metadata ? "/api/saves/metadata" : "/api/saves/all";
    const response = await fetch(request);
    if (!response.ok) throw new Error("Failed to get saves");
    const data = JSON.parse(await response.text(), reviver);
    return data;
}

export function sessionSave() {
    sessionStorage.setItem(CORE.metadata.uid, JSON.stringify(CORE.State, replacer));
}

export function sessionLoad() {
    const sessionState = sessionStorage.getItem(CORE.metadata.uid);
    if (sessionState) {
        loadData(JSON.parse(sessionState, reviver));
        console.log("Loaded session save.")
        return true;
    }
}

export const Save = {
    saveData,
    loadData,
    save,
    load,
    deleteSave,
    getSaves
};