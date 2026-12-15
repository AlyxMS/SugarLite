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
        listing.querySelectorAll("button").forEach(button => button.dataset.filename = metadata.filename);
        saveInterface.append(listing);
    });

    UTIL.on(saveInterface, async function (ev) {
        const button = ev.target.closest("button");
        if (!button || !saveInterface.contains(button)) return;
        const filename = button.dataset.filename;
        if (button.classList.contains("save-button-load")) {
            await UTIL.load(filename);
            UTIL.Dialog.close();
        }
        else if (button.classList.contains("save-button-overwrite")) {
            await UTIL.save(filename);
            if (await UTIL.save(filename)) UTIL.Note.push("Save overwritten.", "success", 3000);
            else UTIL.Note.push("Failed to overwrite save.", "error")
            UTIL.Dialog.close();
        }
        else if (button.classList.contains("save-button-delete")) {
            await UTIL.deleteSave(filename);
            await refreshSaveDialog();
        }
    });

    async function refreshSaveDialog() {
        CORE.saves = await UTIL.getSaves();
        UTIL.Dialog.loadPassage("save");
    }
}