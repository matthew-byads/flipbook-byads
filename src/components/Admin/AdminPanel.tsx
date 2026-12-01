import { useEffect, useMemo, useState } from "react";
import { useProducts } from "../../context/ProductContext";
import { type Hotspot } from "../../data/hotspots";
import { type Page } from "../../data/pages";
import { cn } from "../../utils/cn";
import { generateId } from "../../utils/id";
import { BulkImageManager } from "./BulkImageManager";
import { BulkProductManager } from "./BulkProductManager";

import { ProductSelect, type ProductSelection } from "./ProductSelect";
import { VideoPopup } from "../Catalog/VideoPopup";
import { ImagePopup } from "../Catalog/ImagePopup";
import { VendorManager } from "./VendorManager";
import { SettingsManager } from "./SettingsManager";

type AdminPanelProps = {
    pageId: string;
    allHotspots: Hotspot[];
    onUpdateHotspots: (hotspots: Hotspot[]) => void;
    selectedHotspot: Hotspot | null; // For editing
    onCloseEditor: () => void;
    // If we have a draft hotspot (clicked point or drawn area)
    draftHotspot?: { xPct: number; yPct: number; widthPct?: number; heightPct?: number } | null;
    onClearDraft: () => void;
    visiblePageIds: string[];
    /** The live catalog pages (S3-merged), used to populate the Target Page picker. */
    pages: Page[];
};

type AdminTab = "hotspots" | "products" | "vendors" | "pages" | "settings";

export function AdminPanel({
    pageId,
    allHotspots,
    onUpdateHotspots,
    selectedHotspot,
    onCloseEditor,
    draftHotspot,
    onClearDraft,
    visiblePageIds,
    pages,
}: AdminPanelProps) {
    const { allProducts, getProduct } = useProducts();
    const [activeTab, setActiveTab] = useState<AdminTab>("hotspots");
    const [draftSelection, setDraftSelection] = useState<ProductSelection | null>(null);
    const [isDashboardOpen, setIsDashboardOpen] = useState(false);

    const [hotspotType, setHotspotType] = useState<"product" | "link" | "video" | "image">("product");
    const [selectedTargetPageId, setSelectedTargetPageId] = useState<string>("");
    const [videoUrlDraft, setVideoUrlDraft] = useState<string>("");
    const [imageUrlDraft, setImageUrlDraft] = useState<string>("");
    const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

    useEffect(() => {
        if (selectedHotspot) {
            setHotspotType(selectedHotspot.type || "product");
            setSelectedTargetPageId(selectedHotspot.targetPageId || "");
            setVideoUrlDraft(selectedHotspot.videoUrl || "");
            setImageUrlDraft(selectedHotspot.imageUrl || "");
        } else {
            setHotspotType("product");
            setSelectedTargetPageId("");
            setVideoUrlDraft("");
            setImageUrlDraft("");
        }
    }, [selectedHotspot]);

    // The current product selection (name + referencia + size) for the hotspot being edited.
    // New-style hotspots carry productName/productReferencia/productSize directly; legacy ones
    // (productId only) are derived from the pinned variant so they can be re-edited.
    const editingSelection: ProductSelection | null = useMemo(() => {
        if (!selectedHotspot) return null;
        if (selectedHotspot.productName) {
            return { name: selectedHotspot.productName, referencia: selectedHotspot.productReferencia, size: selectedHotspot.productSize };
        }
        if (selectedHotspot.productId) {
            const p = getProduct(selectedHotspot.productId);
            if (p) return { name: p.name, referencia: p.referencia };
        }
        return null;
    }, [selectedHotspot, getProduct]);

    const handleUpdateProductSelection = (sel: ProductSelection) => {
        if (!selectedHotspot) return;
        const updated = allHotspots.map((h) =>
            h.id === selectedHotspot.id
                ? { ...h, productName: sel.name, productReferencia: sel.referencia, productSize: sel.size, productId: undefined, type: "product" as const, targetPageId: undefined, videoUrl: undefined, imageUrl: undefined }
                : h
        );
        onUpdateHotspots(updated);
    };

    // Switch an existing hotspot to the "product" type without altering its product refs.
    const handleSetProductType = () => {
        if (!selectedHotspot) return;
        const updated = allHotspots.map((h) =>
            h.id === selectedHotspot.id ? { ...h, type: "product" as const, targetPageId: undefined, videoUrl: undefined, imageUrl: undefined } : h
        );
        onUpdateHotspots(updated);
    };

    const handleUpdateLink = (targetId: string) => {
        if (!selectedHotspot) return;
        const updated = allHotspots.map((h) =>
            h.id === selectedHotspot.id ? { ...h, type: "link" as const, targetPageId: targetId, productId: undefined, videoUrl: undefined, imageUrl: undefined } : h
        );
        onUpdateHotspots(updated);
    };

    const handleUpdateVideo = (videoUrl: string) => {
        if (!selectedHotspot) return;
        const updated = allHotspots.map((h) =>
            h.id === selectedHotspot.id ? { ...h, type: "video" as const, videoUrl, imageUrl: undefined, productId: undefined, targetPageId: undefined } : h
        );
        onUpdateHotspots(updated);
    };

    const handleUpdateImage = (imageUrl: string) => {
        if (!selectedHotspot) return;
        const updated = allHotspots.map((h) =>
            h.id === selectedHotspot.id ? { ...h, type: "image" as const, imageUrl, videoUrl: undefined, productId: undefined, targetPageId: undefined } : h
        );
        onUpdateHotspots(updated);
    };

    const handleDelete = () => {
        if (!selectedHotspot) return;
        const updated = allHotspots.filter((h) => h.id !== selectedHotspot.id);
        onUpdateHotspots(updated);
        onCloseEditor();
    };

    // -- Creator Logic for New Hotspot --
    const handleCreateHotspot = (selection?: ProductSelection) => {
        if (!draftHotspot) return;

        let newHotspot: Hotspot;

        if (hotspotType === "product") {
            const sel = selection || draftSelection;
            if (!sel) return;
            newHotspot = {
                id: generateId("admin-"),
                pageId,
                productName: sel.name,
                productReferencia: sel.referencia,
                productSize: sel.size,
                xPct: draftHotspot.xPct,
                yPct: draftHotspot.yPct,
                widthPct: draftHotspot.widthPct,
                heightPct: draftHotspot.heightPct,
                type: "product"
            };
        } else if (hotspotType === "link") {
            if (!selectedTargetPageId) return;
            newHotspot = {
                id: generateId("admin-"),
                pageId,
                targetPageId: selectedTargetPageId,
                xPct: draftHotspot.xPct,
                yPct: draftHotspot.yPct,
                widthPct: draftHotspot.widthPct,
                heightPct: draftHotspot.heightPct,
                type: "link"
            };
        } else if (hotspotType === "video") {
            newHotspot = {
                id: generateId("admin-"),
                pageId,
                videoUrl: videoUrlDraft,
                xPct: draftHotspot.xPct,
                yPct: draftHotspot.yPct,
                widthPct: draftHotspot.widthPct,
                heightPct: draftHotspot.heightPct,
                type: "video"
            };
        } else {
            newHotspot = {
                id: generateId("admin-"),
                pageId,
                imageUrl: imageUrlDraft,
                xPct: draftHotspot.xPct,
                yPct: draftHotspot.yPct,
                widthPct: draftHotspot.widthPct,
                heightPct: draftHotspot.heightPct,
                type: "image"
            };
        }

        onUpdateHotspots([...allHotspots, newHotspot]);
        onClearDraft();
        setDraftSelection(null);
        setSelectedTargetPageId("");
        setVideoUrlDraft("");
        setImageUrlDraft("");
    };

    const handleClearPage = () => {
        if (confirm(`Delete all hotspots on ${visiblePageIds.length > 1 ? 'these pages' : 'this page'}?`)) {
            const updated = allHotspots.filter(h => !visiblePageIds.includes(h.pageId));
            onUpdateHotspots(updated);
        }
    };

    const handleClearAll = () => {
        if (confirm("Delete all hotspots across all pages? This cannot be undone.")) {
            onUpdateHotspots([]);
        }
    };

    const isEditing = !!selectedHotspot;
    const isCreating = !!draftHotspot;

    // If we are actively editing/creating a hotspot, show the focused popover
    if (isEditing || isCreating) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none p-4">
                <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" />
                <div className="bg-white p-4 rounded-2xl shadow-2xl border border-gray-100 w-full max-w-sm pointer-events-auto animate-in zoom-in-95 max-h-[90vh] overflow-y-auto relative z-10">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        {isEditing ? "Edit Hotspot" : "New Hotspot"}
                    </h3>

                    <>
                            <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
                                <button
                                    onClick={() => {
                                        setHotspotType("product");
                                        if (isEditing) handleSetProductType();
                                    }}
                                    className={cn("flex-1 text-xs font-bold py-2 rounded-lg transition-all", hotspotType === "product" ? "bg-white shadow text-black" : "text-gray-500 hover:text-gray-700")}
                                >
                                    Product
                                </button>
                                <button
                                    onClick={() => {
                                        setHotspotType("link");
                                        if (isEditing && selectedTargetPageId) handleUpdateLink(selectedTargetPageId);
                                    }}
                                    className={cn("flex-1 text-xs font-bold py-2 rounded-lg transition-all", hotspotType === "link" ? "bg-white shadow text-black" : "text-gray-500 hover:text-gray-700")}
                                >
                                    Page Link
                                </button>
                                <button
                                    onClick={() => {
                                        setHotspotType("video");
                                        if (isEditing) handleUpdateVideo(videoUrlDraft);
                                    }}
                                    className={cn("flex-1 text-xs font-bold py-2 rounded-lg transition-all", hotspotType === "video" ? "bg-white shadow text-black" : "text-gray-500 hover:text-gray-700")}
                                >
                                    Video
                                </button>
                                <button
                                    onClick={() => {
                                        setHotspotType("image");
                                        if (isEditing) handleUpdateImage(imageUrlDraft);
                                    }}
                                    className={cn("flex-1 text-xs font-bold py-2 rounded-lg transition-all", hotspotType === "image" ? "bg-white shadow text-black" : "text-gray-500 hover:text-gray-700")}
                                >
                                    Image
                                </button>
                            </div>

                            {hotspotType === "product" ? (
                                <>
                                    <ProductSelect
                                        products={allProducts}
                                        value={isEditing ? editingSelection : draftSelection}
                                        onChange={(sel) => {
                                            if (isEditing) handleUpdateProductSelection(sel);
                                            else setDraftSelection(sel);
                                        }}
                                        className="mb-4"
                                    />
                                </>
                            ) : hotspotType === "link" ? (
                                <div className="mb-4 space-y-2">
                                    <label className="text-xs font-bold text-gray-700">Target Page</label>
                                    <select
                                        value={isEditing ? (selectedHotspot.targetPageId || "") : selectedTargetPageId}
                                        onChange={(e) => {
                                            const newTarget = e.target.value;
                                            setSelectedTargetPageId(newTarget);
                                            if (isEditing) handleUpdateLink(newTarget);
                                        }}
                                        className="w-full p-3 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-black outline-none transition-all"
                                    >
                                        <option value="" disabled>Select a page to link to...</option>
                                        {pages.map((p, i) => (
                                            <option key={p.id} value={p.id}>
                                                {p.label || `Page ${i + 1}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : hotspotType === "video" ? (
                                <div className="mb-4 space-y-2">
                                    <label className="text-xs font-bold text-gray-700">Video URL</label>
                                    <input
                                        type="text"
                                        placeholder="YouTube, Vimeo or direct MP4 URL"
                                        value={videoUrlDraft}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setVideoUrlDraft(val);
                                            if (isEditing) handleUpdateVideo(val);
                                        }}
                                        className="w-full p-3 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-black outline-none transition-all"
                                    />
                                    {videoUrlDraft && (
                                        <button
                                            onClick={() => setPreviewVideoUrl(videoUrlDraft)}
                                            className="w-full mt-2 py-2.5 bg-blue-50 border border-blue-100 rounded-xl text-[10px] font-bold text-blue-600 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                            Preview Video
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="mb-4 space-y-2">
                                    <label className="text-xs font-bold text-gray-700">Image URL</label>
                                    <input
                                        type="text"
                                        placeholder="https://... (size guide image)"
                                        value={imageUrlDraft}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setImageUrlDraft(val);
                                            if (isEditing) handleUpdateImage(val);
                                        }}
                                        className="w-full p-3 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-black outline-none transition-all"
                                    />
                                    {imageUrlDraft && (
                                        <button
                                            onClick={() => setPreviewImageUrl(imageUrlDraft)}
                                            className="w-full mt-2 py-2.5 bg-blue-50 border border-blue-100 rounded-xl text-[10px] font-bold text-blue-600 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5.2-5.2a1 1 0 0 0-1.4 0L5 20"/></svg>
                                            Preview Image
                                        </button>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-3">
                                {isEditing ? (
                                    <button
                                        onClick={handleDelete}
                                        className="flex-1 cursor-pointer bg-red-50 text-red-600 py-3 rounded-xl hover:bg-red-100 font-bold text-xs transition-colors"
                                    >
                                        Delete Hotspot
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleCreateHotspot()}
                                        disabled={
                                            hotspotType === "product"
                                                ? !draftSelection
                                                : hotspotType === "link"
                                                    ? !selectedTargetPageId
                                                    : hotspotType === "video"
                                                        ? !videoUrlDraft
                                                        : !imageUrlDraft
                                        }
                                        className="flex-1 cursor-pointer bg-black text-white py-3 rounded-xl hover:bg-gray-800 disabled:opacity-30 font-bold text-xs transition-colors"
                                    >
                                        Place Hotspot
                                    </button>
                                )}

                                <button
                                        onClick={() => {
                                            onCloseEditor();
                                            onClearDraft();
                                            setVideoUrlDraft("");
                                            setImageUrlDraft("");
                                            setDraftSelection(null);
                                            setSelectedTargetPageId("");
                                        }}
                                    className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 font-bold text-xs transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </>
                </div>
                {previewVideoUrl && (
                    <div className="pointer-events-auto">
                        <VideoPopup
                            videoUrl={previewVideoUrl}
                            onClose={() => setPreviewVideoUrl(null)}
                        />
                    </div>
                )}
                {previewImageUrl && (
                    <div className="pointer-events-auto">
                        <ImagePopup
                            imageUrl={previewImageUrl}
                            onClose={() => setPreviewImageUrl(null)}
                        />
                    </div>
                )}
            </div>
        );
    }

    // Default: Show either floating dashboard or collapsed toolbar
    return (
        <div className="fixed bottom-24 sm:bottom-28 right-4 sm:right-6 z-[100] flex flex-col items-end gap-3 pointer-events-auto">
            {isDashboardOpen ? (
                <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 w-[calc(100vw-2rem)] sm:w-[450px] overflow-hidden flex flex-col animate-in slide-in-from-bottom-5 duration-300">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            <h3 className="font-bold text-gray-900 text-sm italic tracking-tight uppercase">Admin Dashboard</h3>
                        </div>
                        <button
                            onClick={() => setIsDashboardOpen(false)}
                            className="p-1 hover:bg-gray-200 rounded-full transition-colors text-gray-400"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-gray-100">
                        {[
                            { id: "hotspots", label: "Hotspots", icon: "📍" },
                            { id: "products", label: "Products", icon: "📦" },
                            { id: "vendors", label: "Vendors", icon: "🏢" },
                            { id: "pages", label: "Pages", icon: "📄" },
                            { id: "settings", label: "Settings", icon: "⚙️" }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as AdminTab)}
                                className={cn(
                                    "flex-1 cursor-pointer py-3 text-[10px] font-bold uppercase tracking-widest transition-all relative overflow-hidden",
                                    activeTab === tab.id ? "text-black" : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                                )}
                            >
                                <div className="flex flex-col items-center gap-1">
                                    <span>{tab.icon}</span>
                                    <span>{tab.label}</span>
                                </div>
                                {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black animate-in slide-in-from-left duration-300" />}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="p-4 max-h-[50vh] sm:max-h-[60vh] overflow-y-auto bg-white">
                        {activeTab === "hotspots" && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleClearPage}
                                        className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl hover:bg-red-100 font-bold text-xs transition-all active:scale-95 cursor-pointer"
                                    >
                                        Clear Page
                                    </button>
                                    <button
                                        onClick={handleClearAll}
                                        className="flex-1 bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 font-bold text-xs transition-all active:scale-[0.98] cursor-pointer"
                                    >
                                        Clear All
                                    </button>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                    <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                                        💡 <strong className="text-gray-900">PRO TIP:</strong> Close this dashboard and <strong className="text-gray-900">Click anywhere</strong> on the flipbook to place a hotspot exactly where you want it.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeTab === "products" && <BulkProductManager />}
                        {activeTab === "vendors" && <VendorManager />}
                        {activeTab === "pages" && <BulkImageManager />}
                        {activeTab === "settings" && <SettingsManager />}
                    </div>

                    {/* Footer */}
                    <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
                        <span className="text-[9px] text-gray-400 font-mono tracking-tighter">FLIPBOOK BYADS v1.0 • ADMIN PANEL</span>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => setIsDashboardOpen(true)}
                        className="bg-black cursor-pointer text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all group relative border-4 border-white"
                        title="Open Admin Dashboard"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16m-7 6h7" /></svg>
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                    </button>

                    <div className="bg-black/80 backdrop-blur text-white text-[10px] px-3 py-1 rounded-full shadow-lg font-bold tracking-tight">
                        DASHBOARD
                    </div>
                </div>
            )}
        </div>
    );
}
