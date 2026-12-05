import { reviver, replacer } from "./json.js";
import { playPassage } from "./utils.js";

export async function saveData(gameData, slot) {
    const response = await fetch(`/api/save/${slot}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(gameData, replacer, "\t")
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result.success;
}

export async function save(slot) { return await saveData(CORE.State, slot); }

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