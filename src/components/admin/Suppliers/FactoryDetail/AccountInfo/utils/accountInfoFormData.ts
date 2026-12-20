import { ISupplierAccount } from "@/src/types/supplier";
import { AccountInfoFormType } from "../Schema";
import { AccountInfoField } from "../types";

/** Rows in the order of the client's sample box. */
export const ACCOUNT_ROWS: { field: AccountInfoField; label: string; placeholder: string }[] = [
  { field: "accountHolder", label: "Account holder", placeholder: "e.g. Singbd Pte Ltd." },
  { field: "accountNumber", label: "Account number", placeholder: "e.g. 01-0-387885-811" },
  { field: "bankNumber", label: "Bank number", placeholder: "e.g. SCBLSG22XXX" },
  { field: "bankName", label: "Name of bank", placeholder: "e.g. Standard Chartered Bank (Singapore) Limited" },
  { field: "iban", label: "IBAN", placeholder: "e.g. DE89 3704 0044 0532 0130 00" },
  { field: "swift", label: "SWIFT", placeholder: "e.g. SCBLSG22XXX" },
];

export const toFormValues = (account?: ISupplierAccount): AccountInfoFormType => ({
  accountHolder: account?.accountHolder ?? "",
  accountNumber: account?.accountNumber ?? "",
  bankNumber: account?.bankNumber ?? "",
  bankName: account?.bankName ?? "",
  iban: account?.iban ?? "",
  swift: account?.swift ?? "",
});

/** IBAN in groups of 4, SWIFT upper-case, the rest trimmed. */
export const toAccountPayload = (d: AccountInfoFormType, savedBy: string, savedAt: string): ISupplierAccount => {
  const iban = d.iban.replace(/\s+/g, "").toUpperCase();
  return {
    accountHolder: d.accountHolder.trim(),
    accountNumber: d.accountNumber.trim(),
    bankNumber: d.bankNumber.trim(),
    bankName: d.bankName.trim(),
    iban: iban.replace(/(.{4})(?=.)/g, "$1 "),
    swift: d.swift.replace(/\s+/g, "").toUpperCase(),
    savedAt,
    savedBy,
  };
};
