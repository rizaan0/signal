import type { FormEventHandler, Ref } from "react";
import { SearchIcon } from "@/components/icons";
import { GlassButton } from "@/components/ui/glass-button";
import { SquircleSurface } from "@/components/ui comp/skiper63";
import { SmoothInput } from "@/components/ui comp/skiper106";

export function WorkspaceSearch({
  label, query, onChange, onSubmit, loading, inputRef, error,
}: {
  label: string;
  query: string;
  onChange: (value: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  loading: boolean;
  inputRef?: Ref<HTMLInputElement>;
  error?: string;
}) {
  return (
    <form role="search" onSubmit={onSubmit}>
      <SquircleSurface
        surfaceClassName="bg-white"
        seedRadius={18}
        blurValue={7}
        className="rounded-[18px] focus-within:ring-2 focus-within:ring-accent"
        contentClassName="flex items-center gap-2 p-2 sm:ps-5"
      >
        <SearchIcon className="hidden size-5 shrink-0 text-secondary sm:block" />
        <label className="sr-only" htmlFor="workspace-search">{label}</label>
        <SmoothInput
          id="workspace-search"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          placeholder={label}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby={error ? "workspace-search-error" : undefined}
          wrapperClassName="min-w-0 flex-1"
          className="min-h-10 w-full bg-transparent px-2 text-base text-primary outline-none placeholder:text-tertiary"
        />
        <GlassButton type="submit" size="sm" tone="inverse" radius="14px" disabled={loading} wrapperClassName="shrink-0">
          {loading ? "Searching…" : "Search"}
        </GlassButton>
      </SquircleSurface>
      {error && <p id="workspace-search-error" role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </form>
  );
}
