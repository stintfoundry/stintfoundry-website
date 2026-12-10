import { LogoMark } from "./brand";

type Cell = { label: string; value: string };

/**
 * The spec strip on product pages: a flat grey label, like the stickers.
 * A row of keys over a row of values: code and mark, material, length,
 * resists, and the heat and year. Desktop: it sits in columns 7 to 12 with a
 * margin all round, its dividers on the grid's gutters; phones: the first
 * four cells in two rows. No outer border; the dividers are faint ink.
 */
export function SpecStrip({
  code,
  cells,
  heat,
  year,
}: {
  code: string | null;
  cells: Cell[];
  heat: string;
  year: number | string;
}) {
  const key = "border-b border-ink/10 px-2.5 py-2 md:px-[calc(0.5*var(--g))]";
  const value = "px-2.5 py-2 md:px-[calc(0.5*var(--g))]";
  // Dividers: on phones between the two columns and the two rows; on desktop
  // between every cell.
  const edges = ["", "border-l", "border-t", "border-l border-t"];

  return (
    <div className="mx-(--inset) mt-(--g) mb-(--g) bg-panel leading-[1.3] md:mx-0 md:mr-(--inset) md:ml-[calc(0.5*var(--g))]">
      <div className="grid grid-cols-2 md:grid-cols-[calc(var(--col)+0.5*var(--g))_calc(2*(var(--col)+var(--g)))_calc(var(--col)+var(--g))_calc(var(--col)+var(--g))_1fr]">
        {[{ label: code ?? "TBD", value: null }, ...cells].map(({ label, value: v }, i) => (
          <div
            key={label}
            className={`flex flex-col border-ink/10 ${edges[i] ?? ""} ${i > 0 ? "md:border-l" : ""} md:border-t-0`}
          >
            <p className={key}>{label}</p>
            {v === null ? (
              <div className={value}>
                <LogoMark className="h-auto w-[min(100%,3.5rem)]" />
              </div>
            ) : (
              <p className={value}>{v}</p>
            )}
          </div>
        ))}
        <div className="hidden flex-col border-l border-ink/10 text-right md:flex">
          <p className={key}>{heat}</p>
          <p className={value}>©{year}</p>
        </div>
      </div>
    </div>
  );
}
