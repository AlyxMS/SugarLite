export default function () {
    UTIL.print("#title", CORE.metadata.title);
    UTIL.on("#save", async function () {
        CORE.saves = await UTIL.getSaves();
        UTIL.Dialog.loadPassage("save").open();
    });
    UTIL.on("#restart", () => {
        sessionStorage.clear();
        location.reload();
    });
    UTIL.on("#dialog", ev => {
        if (ev.target === ev.currentTarget) {
            ev.currentTarget.close();
        }
    });
}