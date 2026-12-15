"use client";

import { Construction, Ruler } from "lucide-react";
import Link from "next/link";
import { SIZE_CHART_ROUTE } from "../SizeChart/utils/sizeChartUtils";
import StyleDocuments from "./StyleDocuments/StyleDocuments";
import Issues from "./Issues/Issues";
import Samples from "./Samples/Samples";
import Skus from "./Skus/Skus";
import Boms from "./Specification/Bom/Boms";
import ImageSheets from "./Specification/ImageSheets/ImageSheets";
import SpecSheets from "./Specification/Spec/SpecSheets";
import Costing from "./Sourcing/Costing/Costing";
import Inspections from "./Sourcing/Inspections/Inspections";
import Orders from "./Sourcing/Orders/Orders";
import SalesContract from "./Sourcing/SalesContract/SalesContract";
import SupplierRequests from "./Sourcing/SupplierRequest/SupplierRequests";
import { ArticleRouteParams } from "./utils/workspaceUtils";

/** Renders the workspace tab body (everything except Properties/Colorways). */
export default function WorkspaceSections({ tab, route }: { tab: string; route: ArticleRouteParams }) {
  switch (tab) {
    case "Samples":
      return <Samples route={route} />;
    case "SKUs":
      return <Skus route={route} />;
    case "Issues":
      return <Issues articleId={route.articleId} />;
    case "Documents":
      return <StyleDocuments articleId={route.articleId} />;
    case "Size Chart":
      return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-14 text-center">
          <Ruler className="size-8 text-primary" />
          <p className="text-secondary">Size charts are managed in the Size Chart Template module.</p>
          <Link href={SIZE_CHART_ROUTE} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">
            Open Size Chart Template
          </Link>
        </div>
      );
    case "Image":
      return <ImageSheets articleId={route.articleId} />;
    case "BOM":
      return <Boms articleId={route.articleId} />;
    case "Spec":
      return <SpecSheets articleId={route.articleId} />;
    case "Costing":
      return <Costing articleId={route.articleId} />;
    case "Orders":
      return <Orders articleId={route.articleId} />;
    case "Supplier Request":
      return <SupplierRequests articleId={route.articleId} />;
    case "Sales Contract":
      return <SalesContract articleId={route.articleId} />;
    case "Inspections":
      return <Inspections articleId={route.articleId} />;
    default:
      return (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-light-dark bg-white p-14 text-center text-secondary-gary">
          <Construction className="size-8" />
          <p>{tab} is not available yet.</p>
        </div>
      );
  }
}
