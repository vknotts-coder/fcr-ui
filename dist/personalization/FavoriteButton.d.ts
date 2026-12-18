export declare function FavoriteButton({ kind, favRef, label, href, initialFavorited, onAdd, onRemove, }: {
    kind: "record" | "listview";
    favRef: string;
    label: string;
    href: string;
    initialFavorited: boolean;
    /** The app's pin action (a "use server" action passed as a prop). */
    onAdd: (kind: "record" | "listview", favRef: string, label: string, href: string) => Promise<void>;
    /** The app's unpin action. */
    onRemove: (favRef: string) => Promise<void>;
}): import("react").JSX.Element;
//# sourceMappingURL=FavoriteButton.d.ts.map