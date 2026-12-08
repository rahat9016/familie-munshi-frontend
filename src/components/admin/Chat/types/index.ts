import { IConversation } from "@/src/types/chat";
import { ReplyFormType } from "../Schema";

export type ConversationFilter = "all" | "unread";

export interface ConversationListProps {
  conversations: IConversation[];
  selectedId?: string;
  search: string;
  filter: ConversationFilter;
  onSearch: (value: string) => void;
  onFilter: (value: ConversationFilter) => void;
  onSelect: (id: string) => void;
}

export interface ReplyFormProps {
  onSubmit: (data: ReplyFormType) => void;
  suggestions: string[];
  disabled?: boolean;
}

export interface ConversationThreadProps {
  conversation: IConversation;
  onReply: (text: string) => void;
  onDelete: () => void;
}
