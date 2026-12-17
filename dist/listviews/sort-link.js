"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useRouter } from "next/navigation";
export function SortLink({ plainHref, shiftHref, className, title, children, }) {
    const router = useRouter();
    return (_jsx("a", { href: plainHref, className: className, title: title, onClick: (e) => {
            if (e.button !== 0)
                return; // middle/right: let the browser handle it
            if (e.metaKey || e.ctrlKey)
                return; // open-in-new-tab (plainHref): native
            e.preventDefault();
            router.push(e.shiftKey ? shiftHref : plainHref, { scroll: false });
        }, children: children }));
}
