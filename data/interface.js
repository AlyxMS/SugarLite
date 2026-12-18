export default function () {
    U.print("#title", CORE.metadata.title);
    U.on("#save", async function () {
        CORE.saves = await U.Save.getSaves();
        U.Dialog.loadPassage("save").open();
    });
    U.on("#restart", () => {
        sessionStorage.clear();
        location.reload();
    });
    U.on("#dialog", ev => {
        if (ev.target === ev.currentTarget) {
            ev.currentTarget.close();
        }
    });
}