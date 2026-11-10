type Props = { index: string; label: string; tags: string; id?: string };

/** Section opener: mono index on the meta column, large title on the content columns. */
export function SectionHead({ index, label, tags, id }: Props) {
  return (
    <div className="page-grid mb-10 items-end gap-y-3 lg:mb-16">
      <p className="label col-span-4 text-fg-subtle lg:col-span-3" data-scramble>
        {index}
      </p>
      <div className="col-span-4 lg:col-span-9">
        <h2 id={id} className="section-title" data-split>
          {label}
        </h2>
        <p className="label mt-3 flex items-center gap-3 text-fg-muted">
          <span aria-hidden="true" className="flex gap-1.5 text-accent">
            <span>+</span>
            <span>⊡</span>
            <span>≡</span>
          </span>
          <span data-scramble>{tags}</span>
        </p>
      </div>
    </div>
  );
}
