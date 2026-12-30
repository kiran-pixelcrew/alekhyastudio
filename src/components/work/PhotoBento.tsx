"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { GalleryLightbox } from "@/components/work/GalleryLightbox";
import type { WorkItem } from "@/data/work";
import { groupPhotoSections } from "@/lib/bentoGrid";

export type PhotoBentoItem = {
  id: string;
  src: string;
  alt: string;
  aspect: "portrait" | "landscape" | "square";
  title?: string;
  width?: number;
  height?: number;
  offsetX?: number;
  offsetY?: number;
  zoom?: number;
};

type PhotoBentoProps = {
  items: PhotoBentoItem[];
  editable?: boolean;
  /** Called after an edit has been saved. */
  onSaved?: () => void;
};

/** Saved offsets are measured on a slot this wide, then scaled to the screen. */
const REFERENCE_SLOT_WIDTH = 312;
const NUDGE_PX = 8;
const OFFSET_LIMIT = 4000;
/** 1 fills the frame. Above crops tighter; below shows more on a matte. */
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_STEP = 0.1;
const NO_ROOM = "No room to move that way. Zoom in or out first.";

function clampOffset(value: number, room = OFFSET_LIMIT) {
  if (!Number.isFinite(value)) return 0;
  const limit = Math.min(room, OFFSET_LIMIT);
  return Math.max(-limit, Math.min(limit, Math.round(value)));
}

function clampZoom(value: number) {
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round(value * 10) / 10));
}

/** The photo's own width divided by height, so it is never stretched. */
function photoRatio(item: PhotoBentoItem) {
  if (item.width && item.height) return item.width / item.height;
  if (item.aspect === "landscape") return 4 / 3;
  if (item.aspect === "square") return 1;
  return 3 / 4;
}

function itemStyle(item: PhotoBentoItem): CSSProperties {
  return {
    ["--photo-ratio" as string]: photoRatio(item),
    ["--photo-zoom" as string]: item.zoom ?? 1,
    ["--work-offset-x" as string]: `calc(${item.offsetX ?? 0} * 100cqw / ${REFERENCE_SLOT_WIDTH})`,
    ["--work-offset-y" as string]: `calc(${item.offsetY ?? 0} * 100cqw / ${REFERENCE_SLOT_WIDTH})`,
  };
}

function ZoomControls({
  zoom,
  disabled,
  onZoom,
}: {
  zoom: number;
  disabled: boolean;
  onZoom: (delta: number) => void;
}) {
  return (
    <div className="work-edit-zoom" role="group" aria-label="Zoom photo">
      <button
        type="button"
        disabled={disabled || zoom <= ZOOM_MIN}
        onClick={() => onZoom(-ZOOM_STEP)}
        aria-label="Zoom out"
      >
        −
      </button>
      <span>{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        disabled={disabled || zoom >= ZOOM_MAX}
        onClick={() => onZoom(ZOOM_STEP)}
        aria-label="Zoom in"
      >
        +
      </button>
    </div>
  );
}

/** Changes whenever the saved photos differ, not just when ids do. */
function itemsSignature(items: PhotoBentoItem[]) {
  return JSON.stringify(
    items.map(({ id, src, alt, offsetX, offsetY, zoom }) => [
      id,
      src,
      alt,
      offsetX,
      offsetY,
      zoom,
    ]),
  );
}

export function PhotoBento({
  items,
  editable = false,
  onSaved,
}: PhotoBentoProps) {
  const [layoutItems, setLayoutItems] = useState(items);
  const [source, setSource] = useState(() => itemsSignature(items));
  const [editing, setEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    roomX: number;
    roomY: number;
    units: number;
    moved: boolean;
  } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const skipClickRef = useRef(false);

  const signature = itemsSignature(items);
  if (signature !== source) {
    setSource(signature);
    setLayoutItems(items);
  }

  const sections = groupPhotoSections(layoutItems);
  const editMode = editable && editing;
  const selectedItem =
    layoutItems.find((item) => item.id === selectedId) ?? layoutItems[0] ?? null;
  const selectedIndex = selectedItem
    ? layoutItems.findIndex((item) => item.id === selectedItem.id)
    : -1;

  if (layoutItems.length === 0) return null;

  const lightboxItems: WorkItem[] = layoutItems.map((item) => ({
    id: item.id,
    title: item.title || item.alt,
    category: "photography",
    alt: item.alt,
    src: item.src,
    aspect: item.aspect,
  }));

  async function persistPhoto(
    id: string,
    changes: { offsetX?: number; offsetY?: number; zoom?: number },
  ) {
    setSaving(true);
    setStatus("Saving…");
    try {
      const res = await fetch("/api/admin/images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...changes }),
      });
      setStatus(res.ok ? "Saved." : "Unable to save photo.");
      if (res.ok) onSaved?.();
    } catch {
      setStatus("Unable to save photo.");
    } finally {
      setSaving(false);
    }
  }

  async function persistOrder(next: PhotoBentoItem[]) {
    setSaving(true);
    setStatus("Saving order…");
    try {
      const res = await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: "work",
          order: next.map((item) => item.id),
        }),
      });
      if (!res.ok) {
        setStatus("Unable to save order.");
        setLayoutItems(items);
        return false;
      }
      setStatus("Order saved.");
      onSaved?.();
      return true;
    } catch {
      setStatus("Unable to save order.");
      setLayoutItems(items);
      return false;
    } finally {
      setSaving(false);
    }
  }

  function updateItem(id: string, changes: Partial<PhotoBentoItem>) {
    setLayoutItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  /** Converts on-screen pixels to saved offset units for one slot. */
  function offsetUnits(id: string) {
    const slot = wrapRef.current?.querySelector<HTMLElement>(
      `[data-photo-id="${id}"]`,
    );
    const width = slot?.getBoundingClientRect().width;
    return width ? REFERENCE_SLOT_WIDTH / width : 1;
  }

  /** How far a photo can pan inside its frame, in saved offset units. */
  function moveRoom(id: string) {
    const slot = wrapRef.current?.querySelector<HTMLElement>(
      `[data-photo-id="${id}"]`,
    );
    const frame = slot?.querySelector<HTMLElement>(".photo-frame");
    if (!slot || !frame) return { x: 0, y: 0 };
    const outer = slot.getBoundingClientRect();
    const inner = frame.getBoundingClientRect();
    const units = offsetUnits(id);
    return {
      x: Math.floor((Math.abs(outer.width - inner.width) / 2) * units),
      y: Math.floor((Math.abs(outer.height - inner.height) / 2) * units),
    };
  }

  async function nudge(id: string, dx: number, dy: number) {
    const item = layoutItems.find((entry) => entry.id === id);
    if (!item) return;
    const room = moveRoom(id);
    const key = dx ? "offsetX" : "offsetY";
    const limit = dx ? room.x : room.y;
    const from = clampOffset(item[key] ?? 0, limit);
    const to = clampOffset(from + (dx || dy), limit);
    if (to === from) {
      setStatus(NO_ROOM);
      return;
    }
    updateItem(id, { [key]: to });
    await persistPhoto(id, { [key]: to });
  }

  async function zoomBy(id: string, delta: number) {
    const item = layoutItems.find((entry) => entry.id === id);
    if (!item) return;
    const zoom = clampZoom((item.zoom ?? 1) + delta);
    updateItem(id, { zoom });
    await persistPhoto(id, { zoom });
  }

  async function resetPhoto(id: string) {
    const changes = { offsetX: 0, offsetY: 0, zoom: 1 };
    updateItem(id, changes);
    await persistPhoto(id, changes);
  }

  function isAdjusted(item: PhotoBentoItem) {
    return Boolean(item.offsetX || item.offsetY) || (item.zoom ?? 1) !== 1;
  }

  async function moveItem(id: string, direction: -1 | 1) {
    const index = layoutItems.findIndex((item) => item.id === id);
    const swapIndex = index + direction;
    if (index < 0 || swapIndex < 0 || swapIndex >= layoutItems.length) return;
    const next = [...layoutItems];
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    setLayoutItems(next);
    await persistOrder(next);
  }

  async function swapItems(fromId: string, toId: string) {
    if (fromId === toId) return;
    const fromIndex = layoutItems.findIndex((item) => item.id === fromId);
    const toIndex = layoutItems.findIndex((item) => item.id === toId);
    if (fromIndex < 0 || toIndex < 0) return;
    const next = [...layoutItems];
    [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
    setLayoutItems(next);
    await persistOrder(next);
  }

  function onPointerDown(
    event: ReactPointerEvent<HTMLButtonElement>,
    item: PhotoBentoItem,
  ) {
    if (!editMode || event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events in tests may not support capture.
    }
    const room = moveRoom(item.id);
    dragRef.current = {
      id: item.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: clampOffset(item.offsetX ?? 0, room.x),
      originY: clampOffset(item.offsetY ?? 0, room.y),
      roomX: room.x,
      roomY: room.y,
      units: offsetUnits(item.id),
      moved: false,
    };
  }

  function draggedOffsets(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current!;
    return {
      offsetX: clampOffset(
        drag.originX + (event.clientX - drag.startX) * drag.units,
        drag.roomX,
      ),
      offsetY: clampOffset(
        drag.originY + (event.clientY - drag.startY) * drag.units,
        drag.roomY,
      ),
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!editMode || !drag || drag.pointerId !== event.pointerId) return;
    const distance = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    if (!drag.moved && distance < 4) return;
    drag.moved = true;
    skipClickRef.current = true;
    updateItem(drag.id, draggedOffsets(event));
  }

  async function onPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved) {
      dragRef.current = null;
      return;
    }
    const offsets = draggedOffsets(event);
    dragRef.current = null;
    setSelectedId(drag.id);
    if (offsets.offsetX === drag.originX && offsets.offsetY === drag.originY) {
      setStatus(NO_ROOM);
      return;
    }
    updateItem(drag.id, offsets);
    await persistPhoto(drag.id, offsets);
  }

  return (
    <>
      {editable ? (
        <div className="work-edit-bar mb-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded-full bg-charcoal px-4 py-2 text-sm text-cream"
            onClick={() => {
              setEditing((current) => !current);
              setSelectedId(null);
              setLightboxIndex(null);
              setStatus("");
            }}
          >
            {editing ? "Done editing" : "Edit layout"}
          </button>
          {editing ? (
            <p className="text-sm text-charcoal-muted">
              Use − and + to zoom a photo inside its frame, then drag it or use
              the arrows to choose what shows. Drag the number onto another photo
              to change order.
              {status ? ` ${status}` : ""}
            </p>
          ) : null}
        </div>
      ) : null}

      {editMode && selectedItem ? (
        <div className="work-edit-toolbar mb-6" role="group" aria-label="Selected photo controls">
          <p className="text-sm text-charcoal">
            Selected: {selectedItem.title || selectedItem.alt}
          </p>
          <div className="work-edit-nudge">
            <button type="button" onClick={() => void nudge(selectedItem.id, 0, -NUDGE_PX)} aria-label="Move up">↑</button>
            <button type="button" onClick={() => void nudge(selectedItem.id, -NUDGE_PX, 0)} aria-label="Move left">←</button>
            <button type="button" onClick={() => void nudge(selectedItem.id, NUDGE_PX, 0)} aria-label="Move right">→</button>
            <button type="button" onClick={() => void nudge(selectedItem.id, 0, NUDGE_PX)} aria-label="Move down">↓</button>
          </div>
          <ZoomControls
            zoom={selectedItem.zoom ?? 1}
            disabled={saving}
            onZoom={(delta) => void zoomBy(selectedItem.id, delta)}
          />
          <div className="work-edit-order-actions">
            <button type="button" disabled={selectedIndex <= 0 || saving} onClick={() => void moveItem(selectedItem.id, -1)} aria-label="Move earlier in gallery">‹</button>
            <button type="button" disabled={selectedIndex === layoutItems.length - 1 || saving} onClick={() => void moveItem(selectedItem.id, 1)} aria-label="Move later in gallery">›</button>
            <button type="button" disabled={saving || !isAdjusted(selectedItem)} onClick={() => void resetPhoto(selectedItem.id)} aria-label="Reset photo position and size">↺</button>
          </div>
        </div>
      ) : null}

      <div
        ref={wrapRef}
        className={`photo-bento-wrap${editMode ? " is-editing" : ""}`}
      >
        {sections.map((section) => (
          <ul
            key={section.startIndex}
            className="photo-section photo-section-trio"
          >
            {section.items.map((item, slotIndex) => {
              const index = section.startIndex + slotIndex;

              return (
                <li
                  key={item.id}
                  data-photo-id={item.id}
                  className={[
                    "photo-bento-item",
                    dragOverId === item.id ? "is-drop-target" : "",
                    selectedId === item.id ? "is-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={itemStyle(item)}
                  onDragOver={(event) => {
                    if (!editMode) return;
                    event.preventDefault();
                    setDragOverId(item.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === item.id) setDragOverId(null);
                  }}
                  onDrop={(event) => {
                    if (!editMode) return;
                    event.preventDefault();
                    const fromId = event.dataTransfer.getData("text/plain");
                    setDragOverId(null);
                    void swapItems(fromId, item.id);
                  }}
                >
                  <button
                    type="button"
                    className="group absolute inset-0 block text-left"
                    onClick={() => {
                      if (skipClickRef.current) {
                        skipClickRef.current = false;
                        return;
                      }
                      if (editMode) {
                        setSelectedId(item.id);
                        return;
                      }
                      setLightboxIndex(index);
                    }}
                    onPointerDown={(event) => onPointerDown(event, item)}
                    onPointerMove={onPointerMove}
                    onPointerUp={(event) => void onPointerUp(event)}
                    onPointerCancel={() => {
                      dragRef.current = null;
                    }}
                    aria-label={
                      editMode
                        ? `Move ${item.title || item.alt}`
                        : `View ${item.title || item.alt} fullscreen`
                    }
                  >
                    <span className="photo-frame">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 768px) 33vw, 33vw"
                        className="object-cover object-center"
                        draggable={false}
                        loading={index < 4 ? "eager" : "lazy"}
                        unoptimized={
                          item.src.startsWith("/images/") ||
                          item.src.includes("res.cloudinary.com")
                        }
                      />
                    </span>
                    {editMode ? null : (
                      <span className="pointer-events-none absolute inset-0 bg-charcoal/0 transition group-hover:bg-charcoal/10" />
                    )}
                  </button>

                  {editMode ? (
                    <div className="work-edit-controls">
                      <button
                        type="button"
                        className="work-edit-order"
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData("text/plain", item.id);
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        aria-label={`Drag to reorder ${item.title || item.alt}`}
                      >
                        {index + 1}
                      </button>
                      <div className="work-edit-nudge" role="group" aria-label="Nudge photo">
                        <button
                          type="button"
                          onClick={() => void nudge(item.id, 0, -NUDGE_PX)}
                          aria-label="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => void nudge(item.id, -NUDGE_PX, 0)}
                          aria-label="Move left"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => void nudge(item.id, NUDGE_PX, 0)}
                          aria-label="Move right"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          onClick={() => void nudge(item.id, 0, NUDGE_PX)}
                          aria-label="Move down"
                        >
                          ↓
                        </button>
                      </div>
                      <ZoomControls
                        zoom={item.zoom ?? 1}
                        disabled={saving}
                        onZoom={(delta) => void zoomBy(item.id, delta)}
                      />
                      <div className="work-edit-order-actions">
                        <button
                          type="button"
                          disabled={index === 0 || saving}
                          onClick={() => void moveItem(item.id, -1)}
                          aria-label="Move earlier in gallery"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          disabled={index === layoutItems.length - 1 || saving}
                          onClick={() => void moveItem(item.id, 1)}
                          aria-label="Move later in gallery"
                        >
                          ›
                        </button>
                        <button
                          type="button"
                          disabled={saving || !isAdjusted(item)}
                          onClick={() => void resetPhoto(item.id)}
                          aria-label="Reset photo position and size"
                        >
                          ↺
                        </button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      {lightboxIndex !== null ? (
        <GalleryLightbox
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      ) : null}
    </>
  );
}
