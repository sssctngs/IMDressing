/* Phone footer: a 2-slide swipe bar. Swiping to the other slide opens its page. */
(() => {
    const bar = document.querySelector(".bottom");
    if (!bar) return;
    const phone = matchMedia("(max-width: 600px), (max-aspect-ratio: 3/4)");
    const links = [...bar.querySelectorAll(".footerbtn")];
    const page = location.pathname.split("/").pop() || "index.html";
    let index = links.findIndex(a => a.getAttribute("href") === page);
    if (index < 0) index = 0;   /* About page: start on Home */

    const align = () => {
        bar.scrollLeft = phone.matches ? index * bar.clientWidth : 0;
    };
    align();
    addEventListener("resize", align);

    let timer;
    bar.addEventListener("scroll", () => {
        if (!phone.matches) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
            const next = Math.round(bar.scrollLeft / bar.clientWidth);
            if (next !== index && links[next]) location.href = links[next].href;
        }, 140);
    });
})();
