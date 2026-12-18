"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
// Pin / unpin a record or list view to the left-rail Favorites — shared shell-personalization control (epic
// robert83976/fcr-dispatch#645 S1b), extracted verbatim from fcr-sales. Optimistic; reverts on error;
// router.refresh() after a successful toggle so the rail (a server component) re-renders. The add/remove
// actions are INJECTED per app (same pattern as @fcr/ui/records) over the shared @fcr/core/favorites logic.
// `favRef` not `ref` — `ref` is reserved by React.
export function FavoriteButton({ kind, favRef, label, href, initialFavorited, onAdd, onRemove, }) {
    const router = useRouter();
    const [fav, setFav] = useState(initialFavorited);
    const [pending, startTransition] = useTransition();
    function toggle() {
        const next = !fav;
        setFav(next); // optimistic
        startTransition(async () => {
            try {
                if (next)
                    await onAdd(kind, favRef, label, href);
                else
                    await onRemove(favRef);
                router.refresh(); // re-render the rail
            }
            catch {
                setFav(!next); // revert on failure
            }
        });
    }
    return (_jsxs("button", { type: "button", onClick: toggle, disabled: pending, "aria-pressed": fav, className: `inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-semibold border disabled:opacity-60 ${fav
            ? "bg-white text-fcr-orange border-fcr-orange"
            : "bg-white text-fcr-steel border-fcr-line hover:border-fcr-orange hover:text-fcr-orange"}`, children: [_jsx("svg", { viewBox: "0 0 24 24", width: "15", height: "15", "aria-hidden": true, fill: fav ? "#cc5500" : "none", stroke: fav ? "#cc5500" : "currentColor", strokeWidth: "2", children: _jsx("path", { d: "M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" }) }), fav ? "Favorited" : "Favorite"] }));
}
