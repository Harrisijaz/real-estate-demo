"use client";

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardCode,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { BoardSkeleton } from "@/components/ui/skeleton";
import { useBookVisit } from "@/components/visits/book-visit-dialog";
import { cn } from "@/lib/cn";
import { formatBudget } from "@/lib/format";
import { useStore } from "@/lib/store";
import { STATUSES, type Status } from "@/lib/types";
import { PipelineCardFace } from "./pipeline-card";
import { PipelineColumn } from "./pipeline-column";

/** Left and right arrows jump one column at a time. */
const jumpColumns: KeyboardCoordinateGetter = (event, { context, currentCoordinates }) => {
  const step = event.code === KeyboardCode.Right ? 1 : event.code === KeyboardCode.Left ? -1 : 0;
  if (step === 0) return undefined;
  event.preventDefault();
  const current = STATUSES.findIndex((s) => s === context.over?.id);
  const target = STATUSES[Math.min(STATUSES.length - 1, Math.max(0, current + step))];
  const rect = context.droppableRects.get(target);
  const card = context.collisionRect;
  if (!rect || !card) return undefined;
  return { x: rect.left + rect.width / 2 - card.width / 2, y: currentCoordinates.y };
};

// Under the pointer when there is one, nearest column for the keyboard.
const collision: CollisionDetection = (args) => {
  if (args.pointerCoordinates) {
    const hits = pointerWithin(args);
    if (hits.length > 0) return hits;
  }
  return closestCenter(args);
};

export function PipelineView() {
  const { state, actions } = useStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showLost, setShowLost] = useState(false);
  const booking = useBookVisit();
  const board = useRef<HTMLDivElement>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short press starts the drag, so a swipe still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: jumpColumns }),
  );

  if (!state) {
    return (
      <>
        <PageHeader title="Pipeline" />
        <BoardSkeleton />
      </>
    );
  }

  const { leads, now } = state;
  const active = leads.find((l) => l.id === activeId);
  const nameOf = (id: string | number) => leads.find((l) => l.id === id)?.name ?? "Lead";
  const openLeads = leads.filter((l) => l.status !== "Deal closed" && l.status !== "Lost");
  const openValue = openLeads.reduce((sum, l) => sum + l.budget, 0);

  const announcements: Announcements = {
    onDragStart: ({ active: a }) => `Picked up ${nameOf(a.id)}.`,
    onDragOver: ({ active: a, over }) => (over ? `${nameOf(a.id)} is over ${over.id}.` : undefined),
    onDragEnd: ({ active: a, over }) => (over ? `${nameOf(a.id)} dropped in ${over.id}.` : `${nameOf(a.id)} put back.`),
    onDragCancel: ({ active: a }) => `${nameOf(a.id)} put back.`,
  };

  function toggleLost() {
    setShowLost(!showLost);
    // The opened column can land past the right edge, so bring it into view.
    if (!showLost) requestAnimationFrame(() => board.current?.scrollTo({ left: board.current.scrollWidth, behavior: "smooth" }));
  }

  function onDragEnd({ active: a, over }: DragEndEvent) {
    setActiveId(null);
    const lead = leads.find((l) => l.id === a.id);
    const status = STATUSES.find((s) => s === over?.id);
    if (!lead || !status || lead.status === status) return;
    const previous: Status = lead.status;
    actions.setStatus(lead.id, status);
    const confirmMove = () =>
      toast.success(`${lead.name} moved to ${status}`, {
        action: { label: "Undo", onClick: () => actions.setStatus(lead.id, previous) },
      });
    // A booked visit needs a date, so ask for it right away.
    if (status === "Visit booked") booking.open(lead.id, { dismissLabel: "Book later", onSkip: confirmMove });
    else confirmMove();
  }

  return (
    <>
      <PageHeader
        title="Pipeline"
        summary={`${openLeads.length} open leads worth ${formatBudget(openValue)}. Drag a card to change its status.`}
      />
      <DndContext
        id="pipeline"
        sensors={sensors}
        collisionDetection={collision}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "Press space to pick up the lead, left and right arrows to change column, space to drop, escape to cancel.",
          },
        }}
        onDragStart={({ active: a }) => setActiveId(String(a.id))}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={onDragEnd}
      >
        <div
          ref={board}
          className={cn(
            "-mx-4 flex items-stretch gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0 xl:gap-4",
            // Snapping fights with auto-scroll while a card is held.
            !activeId && "snap-x snap-mandatory md:snap-none",
          )}
        >
          {STATUSES.map((status) => (
            <PipelineColumn
              key={status}
              status={status}
              now={now}
              leads={leads.filter((l) => l.status === status).sort((a, b) => b.statusChangedAt - a.statusChangedAt)}
              collapsed={status === "Lost" && !showLost}
              onToggle={status === "Lost" ? toggleLost : undefined}
            />
          ))}
        </div>
        {createPortal(
          <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
            {active ? <PipelineCardFace lead={active} now={now} overlay /> : null}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
      {booking.element}
    </>
  );
}
