/* Wooden button chooser: one board with a green and a red cap.
   The page that opens it supplies a label and action for each cap. */
(() => {
    const root = document.getElementById("Chooser");
    const backdrop = document.getElementById("ChooserBackdrop");
    const board = document.getElementById("ChooserBoard");
    const green = root.querySelector(".ChooserGreen");
    const red = root.querySelector(".ChooserRed");
    const cancelBtn = root.querySelector(".ChooserCancel");
    const greenLabel = green.querySelector(".ChooserLabel");
    const redLabel = red.querySelector(".ChooserLabel");

    let greenAction = null;
    let redAction = null;
    let onCancel = null;
    let busy = false;
    let returnTo = null;

    function clearState() {
        greenAction = null;
        redAction = null;
        onCancel = null;
        busy = false;
        green.classList.remove("Picking");
        red.classList.remove("Picking");
    }

    function close(cancelled, refocus = true) {
        const cancel = onCancel;
        clearState();
        root.classList.remove("Open");
        root.setAttribute("aria-hidden", "true");
        if (refocus && returnTo && document.contains(returnTo)) returnTo.focus({ preventScroll: true });
        returnTo = null;
        if (cancelled && cancel) cancel();
    }

    function open(config) {
        clearState();
        greenAction = config.green.action;
        redAction = config.red.action;
        onCancel = config.onCancel || null;
        board.setAttribute("aria-label", config.title || "Choose an option");
        green.setAttribute("aria-label", config.green.label);
        red.setAttribute("aria-label", config.red.label);
        /* Visible text on the caps; longer texts get a smaller font so they fit the round face. */
        greenLabel.textContent = config.green.text || config.green.label;
        redLabel.textContent = config.red.text || config.red.label;
        greenLabel.classList.toggle("Long", greenLabel.textContent.length > 6);
        redLabel.classList.toggle("Long", redLabel.textContent.length > 6);
        returnTo = document.activeElement;
        root.classList.remove("Open");
        void root.offsetWidth;   /* restart the part animations on every open */
        root.classList.add("Open");
        root.setAttribute("aria-hidden", "false");
        board.focus({ preventScroll: true });
    }

    const PRESS_MS = 300;   /* length of ChooserPress; the board starts sliding down after it */

    function pick(button, getAction) {
        if (busy) return;
        const action = getAction();
        busy = true;
        button.classList.remove("Picking");
        void button.offsetWidth;   /* restart the press if it was already used once */
        button.classList.add("Picking");
        setTimeout(() => {
            close(false);
            if (action) action();
        }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : PRESS_MS);
    }

    green.addEventListener("click", () => pick(green, () => greenAction));
    red.addEventListener("click", () => pick(red, () => redAction));
    cancelBtn.addEventListener("click", () => close(true));
    backdrop.addEventListener("click", () => close(true));
    addEventListener("keydown", (e) => {
        if (e.key === "Escape" && root.classList.contains("Open")) close(true);
    });

    window.Chooser = { open, close: () => close(true) };
})();
