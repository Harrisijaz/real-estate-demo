import type { ReactNode } from "react";

export function PageHeader({ title, summary, children }: { title: string; summary?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-8">
      <div className="min-w-0">
        <h1 className="text-[28px] font-bold leading-tight sm:text-[38px]">{title}</h1>
        {summary && <p className="mt-2 text-base text-muted">{summary}</p>}
      </div>
      {children}
    </div>
  );
}
