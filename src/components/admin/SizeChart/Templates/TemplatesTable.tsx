"use client";

import { DataTable } from "@/src/components/ui/data-table";
import { ITableProps } from "@/src/types/common/common";
import { LayoutTemplate } from "lucide-react";

const TemplatesTable = <T,>({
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
  rightComponents,
}: ITableProps<T>) => (
  <DataTable
    columns={columns}
    data={Array.isArray(data) ? data : []}
    totalItems={totalItems}
    currentPage={currentPage}
    itemsPerPage={itemsPerPage}
    onPageChange={setCurrentPage}
    setItemsPerPage={setItemsPerPage}
    icon={<LayoutTemplate />}
    title="Size Chart Template"
    showSearch
    searchValue={search}
    onSearchChange={handleSearchChange}
    searchPlaceholder="Search template, category, fit..."
    isShowStatus={false}
    rightComponents={rightComponents}
    createTitle={createTitle}
    IsCreate={showCreateButton}
    setIsModalOpen={setIsModalOpen}
  />
);

export default TemplatesTable;
