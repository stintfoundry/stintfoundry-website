import type { ComponentProps, ReactNode } from "react";

/**
 * The page grid: 12 columns between the frame margins (4 on phones). Place
 * children with col-start/col-span; nested blocks can use grid-cols-subgrid.
 */
export function Grid({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`grid grid-cols-4 gap-x-(--g) px-(--inset) md:grid-cols-12 ${className}`}
      {...props}
    />
  );
}

/**
 * Opening row of inner pages, on the same columns as the home page: title in
 * column 2, text in column 5, an aside in column 8. Stacked on phones.
 */
export function PageIntro({
  title,
  text,
  aside,
}: {
  title: ReactNode;
  text?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <Grid className="gap-y-4 pt-(--page-top)">
      <h1 className="col-span-4 text-[2rem] leading-none font-medium tracking-display md:col-span-3 md:col-start-2">
        {title}
      </h1>
      {text && <div className="col-span-4 md:col-span-3 md:col-start-5">{text}</div>}
      {aside && <div className="col-span-4 md:col-span-3 md:col-start-8">{aside}</div>}
    </Grid>
  );
}
