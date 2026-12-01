import { IArticleItem } from "../../data/mockStyleData";
import { NewFromStyleFormType } from "../Schema";

export interface NewFromStyleFormProps {
  source: IArticleItem;
  onSubmit: (data: NewFromStyleFormType) => void;
  onCancel: () => void;
}

export interface NewFromStyleProps {
  /** "pick" → choose the source style; "move-from" / "move-to" → move articles. */
  mode: "new" | "move-from" | "move-to" | null;
  articles: IArticleItem[];
  categoryName: string;
  departmentName: string;
  seasonName: string;
  onCreate: (source: IArticleItem, data: NewFromStyleFormType) => void;
  onMoveIn: (items: IArticleItem[]) => void;
  onMoveOut: (items: IArticleItem[], target: string) => void;
  onClose: () => void;
}
