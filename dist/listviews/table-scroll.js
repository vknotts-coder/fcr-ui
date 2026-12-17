"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
// Makes a wide list table's horizontal scrollbar reachable at the TOP as well as the bottom. A thin top strip
// mirrors the table's scroll width and two-way-syncs scrollLeft with the real scroll container below it, so you
// can drag either bar. SSR / no-JS safe: the table still scrolls via its own (bottom) bar; the top strip is
// progressive enhancement. Composes with a sticky first column: the body container is the scroll port and NO
// CSS transform is used, so `position: sticky` on the frozen column keeps working.
export function TableScroll({ children }) {
    const topRef = useRef(null);
    const bodyRef = useRef(null);
    const lock = useRef(false);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const body = bodyRef.current;
        if (!body)
            return;
        const measure = () => setWidth((w) => (body.scrollWidth !== w ? body.scrollWidth : w));
        measure();
        // Safari finishes laying the table out AFTER this effect runs — especially once the display webfont loads —
        // so scrollWidth read synchronously on mount is stale, and the top strip stayed 0-width (no bar) until a
        // reflow (a bottom-scroll or a page scroll) nudged it. Chrome lays out before the effect, so it was fine
        // there. Re-measure after paint, after fonts load, on resize, and whenever the body/table resizes.
        const raf = requestAnimationFrame(() => {
            measure();
            requestAnimationFrame(measure);
        });
        const ro = new ResizeObserver(measure);
        ro.observe(body);
        const table = body.firstElementChild;
        if (table)
            ro.observe(table);
        window.addEventListener("resize", measure);
        document.fonts?.ready?.then(() => measure()).catch(() => { });
        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);
    // Mirror scrollLeft between the two containers; a one-frame lock stops the echoed onScroll from looping.
    function mirror(from, to) {
        if (lock.current || !from || !to)
            return;
        lock.current = true;
        to.scrollLeft = from.scrollLeft;
        requestAnimationFrame(() => {
            lock.current = false;
        });
    }
    return (_jsxs("div", { children: [_jsx("style", { children: TOPBAR_CSS }), _jsx("div", { ref: topRef, "aria-hidden": true, onScroll: () => mirror(topRef.current, bodyRef.current), className: "fcr-topscroll overflow-x-auto overflow-y-hidden", children: _jsx("div", { style: { width, height: 1 } }) }), _jsx("div", { ref: bodyRef, onScroll: () => {
                    mirror(bodyRef.current, topRef.current);
                    // Self-heal: the first real scroll proves the table is laid out, so re-sync the strip width.
                    const b = bodyRef.current;
                    if (b)
                        setWidth((w) => (b.scrollWidth !== w ? b.scrollWidth : w));
                }, className: "overflow-x-auto", children: children })] }));
}
// Force a persistent, grabbable horizontal bar on the top strip — macOS overlay scrollbars would otherwise hide
// a ~1px-tall strip until hover. Scoped to .fcr-topscroll so it never restyles the page's other scrollbars.
const TOPBAR_CSS = `
.fcr-topscroll{scrollbar-width:thin;scrollbar-color:rgba(31,41,55,.4) transparent}
.fcr-topscroll::-webkit-scrollbar{height:11px;-webkit-appearance:none}
.fcr-topscroll::-webkit-scrollbar-thumb{background:rgba(31,41,55,.4);border-radius:6px}
.fcr-topscroll::-webkit-scrollbar-thumb:hover{background:rgba(31,41,55,.6)}
`;
