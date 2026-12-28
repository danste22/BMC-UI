import { cn } from "@/lib/utils";

/** A node's own name beside or under its port, cut short when it is long. */
export default function NodeName({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      data-slot="node-name"
      title={name}
      className={cn(
        "max-w-40 truncate text-xs font-normal text-muted-foreground",
        className
      )}
    >
      {name}
    </span>
  );
}
