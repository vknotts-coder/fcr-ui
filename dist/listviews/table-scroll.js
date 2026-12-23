"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
// Makes a wide list table's horizontal scroll reachable + VISIBLE at the TOP as well as the bottom. The body
// (below) is the real scroll port — a `position: sticky` first column keeps working because the port uses no
// CSS transform — and the top bar is a CUSTOM always-visible track + thumb that drives the body's scrollLeft
// and mirrors from it on scroll.
//
// ⚠ Why a custom bar and not a styled native one: macOS Chrome uses OVERLAY scrollbars (hidden until you
// scroll/hover), and `::-webkit-scrollbar` CSS can't force them to a persistent classic bar when the OS is set
// to "show scroll bars when scrolling" — so the old native-strip approach rendered a 1px, invisible strip
// there (the table scrolled via trackpad but the user saw no bar). A real div track+thumb is overlay-proof and
// identical across platforms. Only shown when the table overflows; SSR / no-JS safe (the body still scrolls on
// its own; the bar appears once measured).
export function TableScroll({ children }) {
    const bodyRef = useRef(null);
    const [dims, setDims] = useState({ scrollW: 0, clientW: 0, left: 0 });
    const drag = useRef(null);
    const read = () => {
        const b = bodyRef.current;
        return b ? { scrollW: b.scrollWidth, clientW: b.clientWidth, left: b.scrollLeft } : null;
    };
    const sync = () => {
        const next = read();
        if (!next)
            return;
        setDims((d) => (d.scrollW === next.scrollW && d.clientW === next.clientW && d.left === next.left ? d : next));
    };
    useEffect(() => {
        const body = bodyRef.current;
        if (!body)
            return;
        sync();
        // Re-measure after paint + after the display webfont loads (Safari lays the table out AFTER this effect, so
        // an immediate read is stale), on resize, and whenever the body/table resizes.
        const raf = requestAnimationFrame(() => {
            sync();
            requestAnimationFrame(sync);
        });
        const ro = new ResizeObserver(sync);
        ro.observe(body);
        const table = body.firstElementChild;
        if (table)
            ro.observe(table);
        window.addEventListener("resize", sync);
        document.fonts?.ready?.then(() => sync()).catch(() => { });
        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            window.removeEventListener("resize", sync);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const scrollRange = Math.max(0, dims.scrollW - dims.clientW);
    const overflow = scrollRange > 1;
    const trackW = dims.clientW; // the track spans the same visible width as the scroll port
    const thumbW = overflow ? Math.max(28, Math.round((dims.clientW / dims.scrollW) * trackW)) : 0;
    const trackRange = Math.max(1, trackW - thumbW);
    const thumbLeft = overflow ? (dims.left / scrollRange) * trackRange : 0;
    // Drag the thumb → set the body's scrollLeft (pointer-captured so a drag off the thumb keeps working).
    function onThumbDown(e) {
        const body = bodyRef.current;
        if (!body)
            return;
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        drag.current = { startX: e.clientX, startLeft: body.scrollLeft };
    }
    function onThumbMove(e) {
        const body = bodyRef.current;
        if (!drag.current || !body)
            return;
        const dx = e.clientX - drag.current.startX;
        body.scrollLeft = drag.current.startLeft + (dx / trackRange) * scrollRange;
    }
    function onThumbUp(e) {
        drag.current = null;
        e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    return (_jsxs("div", { children: [overflow && (_jsx("div", { "aria-hidden": true, style: { height: 12, borderRadius: 6, background: "#e6eaf0", position: "relative", marginBottom: 6, touchAction: "none" }, children: _jsx("div", { onPointerDown: onThumbDown, onPointerMove: onThumbMove, onPointerUp: onThumbUp, onPointerCancel: onThumbUp, style: {
                        position: "absolute",
                        top: 1,
                        height: 10,
                        width: thumbW,
                        left: Math.min(Math.max(0, thumbLeft), trackRange),
                        background: "#8a93a3",
                        borderRadius: 5,
                        cursor: "grab",
                    } }) })), _jsx("div", { ref: bodyRef, onScroll: sync, className: "overflow-x-auto", children: children })] }));
}
