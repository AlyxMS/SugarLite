export default function () {
    const saveInterface = document.getElementById("save-interface");
    //New Save
    const input = document.getElementById("save-new-savename");
    const newSaveButton = document.getElementById("save-new-button");
    const save = async function () {
        let savename = input.value;
        if (!savename) savename = "New Save";
        if (await U.Save.save(null, savename)) U.Note.push("Game saved.", "success", 3000);
        else U.Note.push("Failed to save.", "error")
        U.Dialog.close();
    };
    U.on(input, async ev => { if (ev.key === "Enter") await save(); }, "keydown");
    U.on(newSaveButton, save);

    //Existing saves
    CORE.saves.forEach(metadata => {
        let listing = U.html(`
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

    U.on(saveInterface, async function (ev) {
        const button = ev.target.closest("button");
        if (!button || !saveInterface.contains(button)) return;
        const filename = button.dataset.filename;
        if (button.classList.contains("save-button-load")) {
            await U.Save.load(filename);
            U.Dialog.close();
        }
        else if (button.classList.contains("save-button-overwrite")) {
            await U.Save.save(filename);
            if (await U.Save.save(filename)) U.Note.push("Save overwritten.", "success", 3000);
            else U.Note.push("Failed to overwrite save.", "error")
            U.Dialog.close();
        }
        else if (button.classList.contains("save-button-delete")) {
            await U.Save.deleteSave(filename);
            await refreshSaveDialog();
        }
    });

    async function refreshSaveDialog() {
        CORE.saves = await U.Save.getSaves();
        U.Dialog.loadPassage("save");
    }
}