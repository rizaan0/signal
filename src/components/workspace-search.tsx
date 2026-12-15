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
        className="rounded-[18px]"
        contentClassName="flex items-center gap-2 p-2 sm:ps-3"
      >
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
          wrapperClassName="min-w-0 flex-1 text-base"
          className="h-10 w-full appearance-none border-0 bg-transparent px-2 py-0 text-base leading-10 text-primary shadow-none outline-none ring-0 placeholder:text-tertiary focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
        />
        <GlassButton type="submit" size="icon" aria-label="Search" title="Search" disabled={loading} wrapperClassName="shrink-0" className="rounded-full focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
          <SearchIcon className="size-[1.1rem]" />
        </GlassButton>
      </SquircleSurface>
      {error && <p id="workspace-search-error" role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </form>
  );
}
