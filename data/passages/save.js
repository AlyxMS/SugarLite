export default function () {
    const saveInterface = document.getElementById("save-interface");
    //New Save
    const input = document.getElementById("save-new-savename");
    const newSaveButton = document.getElementById("save-new-button");
    const save = async function () {
        let savename = input.value;
        if (!savename) savename = "New Save";
        if (await UTIL.save(null, savename)) UTIL.Note.push("Game saved.", "success", 3000);
        else UTIL.Note.push("Failed to save.", "error")
        UTIL.Dialog.close();
    };
    UTIL.on(input, async ev => { if (ev.key === "Enter") await save(); }, "keydown");
    UTIL.on(newSaveButton, save);

    //Existing saves
    CORE.saves.forEach(metadata => {
        let listing = UTIL.html(`
        <span>
            <span class="save-name">${metadata.savename}</span>
            <span class="save-filename">- ${metadata.filename}.json</span>
        </span>
        <div class="buttons">
            <button class="save-button-load">Load</button>
            <button class="save-button-overwrite">Overwrite</button>
            <button class="save-button-delete">Delete</button>
        </div>
        `);
        UTIL.on(listing.querySelector(".save-button-load"), async function () {
            await UTIL.load(metadata.filename);
            UTIL.Dialog.close();
        });
        UTIL.on(listing.querySelector(".save-button-overwrite"), async function () {
            await UTIL.save(metadata.filename);
            UTIL.Dialog.close();
        });
        UTIL.on(listing.querySelector(".save-button-delete"), async function () {
            await UTIL.deleteSave(metadata.filename);
            await refreshSaveDialog();
        });
        saveInterface.append(listing);
    });

    async function refreshSaveDialog() {
        CORE.saves = await UTIL.getSaves();
        UTIL.Dialog.loadPassage("save");
    }
}