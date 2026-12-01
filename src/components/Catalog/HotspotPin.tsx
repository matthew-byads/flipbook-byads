import { type Hotspot } from "../../data/hotspots";
import { cn } from "../../utils/cn";

type HotspotPinProps = {
    hotspot: Hotspot;
    onClick: (e: React.MouseEvent) => void;
    isActive?: boolean;
    isAdmin?: boolean;
};

export function HotspotPin({ hotspot, onClick, isActive, isAdmin }: HotspotPinProps) {
    const isArea = hotspot.widthPct !== undefined && hotspot.heightPct !== undefined;

    return (
        <button
            onPointerDown={(e) => {
                e.stopPropagation();
            }}
            onClick={(e) => {
                e.stopPropagation();
                onClick(e);
            }}
            className={cn(
                "cursor-pointer absolute flex items-center justify-center z-10",
                !isArea && "-translate-x-1/2 -translate-y-1/2 rounded-full",
                isArea ? "rounded-md" : (hotspot.type === "link" ? "w-[10px] h-[10px]" : "w-8 h-8"),
                isAdmin
                    ? (isArea ? "bg-red-500/30 border border-red-500 hover:bg-red-500/40" : "bg-red-500/90 hover:bg-red-600 shadow-lg hover:scale-110")
                    : (isArea ? "bg-white/20 border border-white/40 hover:bg-white/30" : "bg-white/90 hover:bg-white shadow-lg hover:scale-110"),
                isActive && hotspot.type !== "link" && !isArea ? "scale-110 z-20" : "z-10"
            )}
            style={{
                left: `${hotspot.xPct}%`,
                top: `${hotspot.yPct}%`,
                ...(isArea ? { width: `${hotspot.widthPct}%`, height: `${hotspot.heightPct}%` } : {})
            }}
            aria-label={hotspot.label || "Product Hotspot"}
            data-hotspot-pin="true"
        >
            {!isArea && (
                <>
                    {hotspot.type === "link" ? (
                        <svg className={cn("w-2 h-2 pointer-events-none", isAdmin ? "text-white" : "text-black")} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                    ) : hotspot.type === "video" ? (
                        <svg className={cn("w-3.5 h-3.5 ml-0.5 fill-current pointer-events-none", isAdmin ? "text-white" : "text-black")} viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                    ) : hotspot.type === "image" ? (
                        <svg className={cn("w-3.5 h-3.5 pointer-events-none", isAdmin ? "text-white" : "text-black")} fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5.2-5.2a1 1 0 0 0-1.4 0L5 20"/></svg>
                    ) : (
                        <svg className={cn("w-3.5 h-3.5 pointer-events-none", isAdmin ? "text-white" : "text-black")} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    )}
                </>
            )}

            {isArea && (
                hotspot.type === "link" ? (
                    <svg className={cn("w-6 h-6 opacity-60 pointer-events-none", isAdmin ? "text-red-600" : "text-white")} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                ) : hotspot.type === "video" ? (
                    <svg className={cn("w-6 h-6 opacity-60 fill-current pointer-events-none", isAdmin ? "text-red-600" : "text-white")} viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                ) : hotspot.type === "image" ? (
                    <svg className={cn("w-6 h-6 opacity-60 pointer-events-none", isAdmin ? "text-red-600" : "text-white")} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5.2-5.2a1 1 0 0 0-1.4 0L5 20"/></svg>
                ) : (
                    <svg className={cn("w-6 h-6 opacity-60 pointer-events-none", isAdmin ? "text-red-600" : "text-white")} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                )
            )}
        </button>
    );
}
