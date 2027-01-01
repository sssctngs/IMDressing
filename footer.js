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

    /* Tapping the edge arrow slides to the neighbouring slide, which then opens its page. */
    bar.addEventListener("click", (e) => {
        if (!phone.matches) return;
        const x = e.clientX - bar.getBoundingClientRect().left;
        const next = x <= 56 && index > 0 ? index - 1
            : x >= bar.clientWidth - 56 && index < links.length - 1 ? index + 1
            : -1;
        if (next < 0) return;
        e.preventDefault();
        bar.scrollTo({ left: next * bar.clientWidth, behavior: "smooth" });
    });
})();
