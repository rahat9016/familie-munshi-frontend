import { IChatMessage, IStaffConversation } from "@/src/types/chat";
import { ErrorType, ReadFilter } from "@/src/types/common/common";
import { ReplyFormType } from "../Schema";

/** List row: the conversation plus its read state in this browser. */
export type ConversationRow = IStaffConversation & { unread: boolean };

export interface ConversationListProps {
  conversations: ConversationRow[];
  selectedId?: string;
  search: string;
  filter: ReadFilter;
  isLoading: boolean;
  error?: ErrorType | null;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onSearch: (value: string) => void;
  onFilter: (value: ReadFilter) => void;
  onSelect: (id: string) => void;
}

export interface ReplyFormProps {
  onSubmit: (data: ReplyFormType) => void;
  suggestions: string[];
  disabled?: boolean;
  error?: ErrorType | null;
}

export interface ConversationThreadProps {
  conversation: IStaffConversation;
  /** Holds CHAT_REPLY: may answer and close. */
  canReply: boolean;
}

export interface ThreadMessagesProps {
  messages: IChatMessage[];
  visitorName: string;
}
