"use client";

import { DataTable } from "@/src/components/ui/data-table";
import { ITableProps } from "@/src/types/common/common";

/** Embedded (plain) table — the section header holds title + create button. */
const ColoredMaterialsTable = <T,>({
  columns,
  data,
}: Pick<ITableProps<T>, "columns" | "data">) => (
  <DataTable
    variant="plain"
    columns={columns}
    data={Array.isArray(data) ? data : []}
  />
);

export default ColoredMaterialsTable;
