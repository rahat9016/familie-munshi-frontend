import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { careLabelLanguages, careTextIn, ICareLabel } from "@/src/types/careLabel";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Pencil, Trash2 } from "lucide-react";
import CareSymbol from "../../shared/CareSymbol";

type Column = CommentGridColumn<ICareLabel>;

export interface CareInfoRowActions {
  /** Extra languages shown as columns (German / English always are). */
  extraLanguages: string[];
  onChange: (label: ICareLabel, patch: Partial<ICareLabel>) => void;
  onEdit: (label: ICareLabel) => void;
  onDelete: (label: ICareLabel) => void;
}

const plain = (key: "careType" | "purpose" | "code", header: string, minWidth: string): Column => ({
  key,
  header,
  minWidth,
  filterValue: (l) => l[key],
  render: (l) => <span className="text-xs text-secondary">{l[key]}</span>,
});

/** One editable language cell; "—" when the label doesn't use that language. */
const languageColumn = (language: string, onChange: CareInfoRowActions["onChange"]): Column => ({
  key: `lang:${language}`,
  header: language,
  minWidth: "min-w-48",
  noPadding: true,
  filterValue: (l) => careTextIn(l, language),
  render: (l) => {
    const isEnglish = language === "English";
    const isGerman = language === "German";
    if (!isEnglish && !isGerman && !careLabelLanguages(l).includes(language))
      return <span className="block px-3 py-2 text-xs text-secondary-gary/50" title={`${language} not selected for this label`}>—</span>;
    return (
      <InlineTextCell
        multiline
        value={isEnglish ? l.english : isGerman ? l.german : (l.translations?.[language] ?? "")}
        maxLength={120}
        placeholder={language}
        ariaLabel={`${language} text for ${l.name}`}
        onCommit={(text) =>
          onChange(
            l,
            isEnglish ? { english: text } : isGerman ? { german: text } : { translations: { ...l.translations, [language]: text } }
          )
        }
      />
    );
  },
});

/** Care Info grid: text wraps in full, every language a column. */
export const GetCareInfoColumns = ({ extraLanguages, onChange, onEdit, onDelete }: CareInfoRowActions): Column[] => [
  {
    key: "name",
    header: "Care Label",
    minWidth: "min-w-52",
    noPadding: true,
    filterValue: (l) => l.name,
    render: (l) => (
      <InlineTextCell multiline value={l.name} maxLength={80} ariaLabel={`Care label ${l.name}`} onCommit={(name) => name.trim() && onChange(l, { name })} />
    ),
  },
  {
    key: "image",
    header: "Image",
    align: "center",
    minWidth: "min-w-20",
    render: (l) =>
      l.image ? (
        <PreviewThumb src={l.image} alt={l.name} title={`Care label · ${l.name}`} size="large" className="size-12" />
      ) : l.purpose === "Icon" ? (
        <CareSymbol careType={l.careType} symbol={l.symbol} className="mx-auto size-9" />
      ) : null,
  },
  plain("careType", "Care Type", "min-w-28"),
  { key: "type", header: "Type", minWidth: "min-w-24", filterValue: () => "Care Label", render: () => <span className="text-xs text-secondary">Care Label</span> },
  plain("purpose", "Purpose", "min-w-20"),
  plain("code", "Code", "min-w-16"),
  languageColumn("German", onChange),
  languageColumn("English", onChange),
  ...extraLanguages.map((lang) => languageColumn(lang, onChange)),
  {
    key: "modified",
    header: "Modified",
    minWidth: "min-w-36",
    filterValue: (l) => formatDateTime(l.modifiedAt),
    render: (l) => <span className="text-xs text-secondary-gary">{formatDateTime(l.modifiedAt)}</span>,
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (l) => (
      <RowActionsMenu
        label={`Actions for ${l.name}`}
        actions={[
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit(l) },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete(l) },
        ]}
      />
    ),
  },
];
