import { IClassificationStep } from "@/src/types/styleProperties";

export interface IStyleProperty {
  code: string;
  styleType: string;
  sizeChartTemplate: string;
  deliveryMonth: string;
  collectionType: string;
  categoryId: string;
  categoryName: string;
  seasonId: string;
  departmentId: string;
  supplierId: string;
  assignedBranchId: string;
  assignedBranchName: string;
  carryOver: boolean;
  autoProtoSr: boolean;
  autoSmsSr: boolean;
  autoFfpSr: boolean;
  createdAt: string;
  /** Group → Sub Category the style is made for (its "Article" number). */
  classification?: IClassificationStep[];
  /** Style number this one was copied from. */
  copiedFrom?: string;
}

export interface IStylePropertyState {
  items: Record<string, IStyleProperty>;
}
