"use client";

import { DataTable } from "@/src/components/ui/data-table";
import { ITableProps } from "@/src/types/common/common";
import { Shapes } from "lucide-react";

const StyleCategoriesTable = <T,>({
  title = "Categories",
  columns,
  data,
  isLoading = false,
  totalItems = 0,
  currentPage = 1,
  itemsPerPage = 10,
  setCurrentPage,
  setItemsPerPage,
  search = "",
  showSearch,
  handleSearchChange,
  setIsModalOpen,
  showCreateButton = false,
  createTitle,
  breadcrumbLabels,
}: ITableProps<T> & { title?: string }) => {
  return (
    <DataTable
      columns={columns}
      data={Array.isArray(data) ? data : []}
      isLoading={isLoading}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={setCurrentPage}
      setItemsPerPage={setItemsPerPage}
      icon={<Shapes />}
      title={title}
      showSearch={showSearch}
      searchValue={search}
      onSearchChange={handleSearchChange}
      searchPlaceholder="Search category..."
      isShowStatus
      createTitle={createTitle}
      IsCreate={showCreateButton}
      setIsModalOpen={setIsModalOpen}
      breadcrumbLabels={breadcrumbLabels}
    />
  );
};

export default StyleCategoriesTable;
