import { IChatMessage } from "@/src/types/chat";
import { ErrorType } from "@/src/types/common/common";
import { ChatMessageFormType } from "../Schema";

export interface ChatMessageFormProps {
  onSubmit: (data: ChatMessageFormType) => void;
  error?: ErrorType | null;
  isPending?: boolean;
}

export interface ChatMessagesProps {
  messages: IChatMessage[];
  isOpen: boolean;
  isLoading: boolean;
  loadError?: ErrorType | null;
  hasOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
}

export interface SupportChatProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}
