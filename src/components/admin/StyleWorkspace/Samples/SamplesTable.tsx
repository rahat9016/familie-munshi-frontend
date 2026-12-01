"use client";

import { DataTable } from "@/src/components/ui/data-table";
import { ITableProps } from "@/src/types/common/common";
import { FlaskConical } from "lucide-react";

const SamplesTable = <T,>({
  columns,
  data,
  totalItems = 0,
  currentPage = 1,
  itemsPerPage = 10,
  setCurrentPage,
  setItemsPerPage,
  search = "",
  handleSearchChange,
  setIsModalOpen,
  showCreateButton = false,
  createTitle,
}: ITableProps<T>) => (
  <DataTable
    columns={columns}
    data={Array.isArray(data) ? data : []}
    totalItems={totalItems}
    currentPage={currentPage}
    itemsPerPage={itemsPerPage}
    onPageChange={setCurrentPage}
    setItemsPerPage={setItemsPerPage}
    icon={<FlaskConical />}
    title="Samples"
    showSearch
    searchValue={search}
    onSearchChange={handleSearchChange}
    searchPlaceholder="Search sample, type, colorway…"
    isShowStatus={false}
    dense
    createTitle={createTitle}
    IsCreate={showCreateButton}
    setIsModalOpen={setIsModalOpen}
  />
);

export default SamplesTable;
