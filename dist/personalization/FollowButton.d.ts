export declare function FollowButton<T extends string>({ type, id, initialFollowing, compact, onToggle, }: {
    type: T;
    id: string;
    initialFollowing: boolean;
    /** Compact = a star-icon-only toggle (no "Follow"/"Following" label, no min-height), so a dense list row
     *  isn't forced tall by the button. The full labeled button is the default. */
    compact?: boolean;
    /** The app's follow/unfollow action (a "use server" action passed as a prop). Called with the record
     *  type (the app's own union T), its id, and the desired follow state. */
    onToggle: (type: T, id: string, follow: boolean) => Promise<void>;
}): import("react").JSX.Element;
//# sourceMappingURL=FollowButton.d.ts.map