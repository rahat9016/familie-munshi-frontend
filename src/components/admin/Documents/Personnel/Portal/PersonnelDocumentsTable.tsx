"use client";

import { DataTable } from "@/src/components/ui/data-table";
import { ITableProps } from "@/src/types/common/common";
import { FolderOpen } from "lucide-react";

const PersonnelDocumentsTable = <T,>({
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
    icon={<FolderOpen />}
    title="Personnel Portal"
    showSearch
    searchValue={search}
    onSearchChange={handleSearchChange}
    searchPlaceholder="Search document, person or file..."
    isShowStatus={false}
    showColumnFilters
    createTitle={createTitle}
    IsCreate={showCreateButton}
    setIsModalOpen={setIsModalOpen}
  />
);

export default PersonnelDocumentsTable;
