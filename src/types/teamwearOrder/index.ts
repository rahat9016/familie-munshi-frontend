/** A Custom-Teamwear bulk order placed on the website (kept in the browser until the API exists). */
export interface ITeamwearOrderLine {
  /** Style number (article id). */
  articleId: string;
  /** Colorway number, e.g. "5525". */
  colorway: string;
  /** Colorway marketing name the customer picked, e.g. "Mid Night Navy". */
  marketingName: string;
  size: string;
  qty: number;
  /** Product page bits for the customer's order list. */
  title: string;
  slug: string;
  image: string;
  price: number;
}

export interface ITeamwearCustomer {
  name: string;
  recipientAddress: string;
  warehouseLocation: string;
  contactNumber: string;
  email: string;
}

export interface ITeamwearOrder {
  number: string;
  createdAt: string;
  status: "PLACED" | "CANCELLED";
  /** When the customer wants to receive it (yyyy-MM-dd). */
  targetDate: string;
  customer: ITeamwearCustomer;
  lines: ITeamwearOrderLine[];
}
