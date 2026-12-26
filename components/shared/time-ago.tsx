"use client";

import { useEffect, useState } from "react";
import { formatDate, formatTimeAgo } from "@/lib/utils";

export function TimeAgo({
  date,
  prefix = "Updated",
  className,
}: {
  date?: string | null;
  prefix?: string;
  className?: string;
}) {
  const [label, setLabel] = useState<string>(() =>
    date ? formatDate(date) : "Recently"
  );

  useEffect(() => {
    if (!date) return;
    setLabel(formatTimeAgo(date));

    const id = setInterval(() => {
      setLabel(formatTimeAgo(date));
    }, 60_000);

    return () => clearInterval(id);
  }, [date]);

  return (
    <span className={className} title={date ? formatDate(date) : undefined}>
      {prefix ? `${prefix} ${label}` : label}
    </span>
  );
}