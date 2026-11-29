import {
  IMeasurementRow,
  IPom,
  ISize,
  ISizeChartTemplate,
  ISizeRange,
  ITemplateInfo,
  SizeTypeKey,
} from "@/src/types/sizeChart";

const SEED_DATE = "2026-09-05T08:10:00.000Z";

const LETTER = [
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
  "7XL",
  "8XL",
];
const LETTER_D = [
  "30",
  "32",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "46",
  "48",
  "50",
  "52",
  "54",
];
const LETTER_US = [
  "00",
  "0",
  "2",
  "4",
  "6",
  "8",
  "10",
  "12",
  "14",
  "16",
  "18",
  "20",
  "22",
];
const NUMERIC = [
  "28",
  "29",
  "30",
  "31",
  "32",
  "33",
  "34",
  "35",
  "36",
  "38",
  "40",
  "42",
];
const LENGTHS = ["30", "32", "34", "36", "38"];

const size = (
  id: string,
  name: string,
  dimensionType: ISize["dimensionType"],
  sizeTypes: Partial<Record<SizeTypeKey, string>> = {},
  priceTag = false
): ISize => ({
  id,
  name,
  dimensionType,
  sizeTypes,
  priceTag,
  createdAt: SEED_DATE,
});

export const SEED_SIZES: ISize[] = [
  ...LETTER.map((n, i) =>
    size(
      `sz-l-${n}`,
      n,
      "Size",
      { D: LETTER_D[i], US: LETTER_US[i] },
      i >= 2 && i <= 7
    )
  ),
  ...NUMERIC.map((n) => size(`sz-n-${n}`, n, "Size")),
  ...LENGTHS.map((n) => size(`sz-len-${n}`, n, "Length")),
];

const LETTER_RANGE = ["S", "M", "L", "XL", "XXL", "3XL"];

const gradeRow = (
  id: string,
  label: string,
  columns: string[],
  base: number,
  step: number,
  baseIndex: number
) => ({
  id,
  label,
  aiConnect: false,
  values: Object.fromEntries(
    columns.map((c, i) => [c, String(base + (i - baseIndex) * step)])
  ),
});

export const SEED_SIZE_RANGES: ISizeRange[] = [
  {
    id: "sr-letter",
    name: "Letter Size",
    defaultSize: "L",
    grading: true,
    dimensional: 1,
    aiPlug: true,
    selection: { Size: LETTER_RANGE, Length: [], Depth: [], Angle: [] },
    enabledCells: LETTER_RANGE,
    approvedSizes: LETTER_RANGE,
    approvedAt: SEED_DATE,
    rows: [gradeRow("gr-letter-1", "", LETTER_RANGE, 108, 6, 2)],
    createdAt: SEED_DATE,
  },
  {
    id: "sr-rtw-female",
    name: "RTW Size female",
    defaultSize: "M",
    grading: true,
    dimensional: 1,
    aiPlug: false,
    selection: {
      Size: ["XS", "S", "M", "L", "XL"],
      Length: [],
      Depth: [],
      Angle: [],
    },
    enabledCells: ["XS", "S", "M", "L", "XL"],
    approvedSizes: ["XS", "S", "M", "L", "XL"],
    approvedAt: SEED_DATE,
    rows: [],
    createdAt: SEED_DATE,
  },
  {
    id: "sr-inch-2dim",
    name: "Inch-2Dim-33_34",
    defaultSize: "33",
    grading: true,
    dimensional: 2,
    aiPlug: false,
    selection: {
      Size: ["30", "31", "32", "33", "34", "35", "36", "38"],
      Length: ["30", "32", "34", "36"],
      Depth: [],
      Angle: [],
    },
    enabledCells: ["30", "31", "32", "33", "34", "35", "36", "38"].flatMap(
      (s) => ["30", "32", "34", "36"].map((l) => `${s} / ${l}`)
    ),
    approvedSizes: [],
    rows: [],
    createdAt: SEED_DATE,
  },
  {
    id: "sr-junior",
    name: "Lettersize Junior",
    defaultSize: "S",
    grading: false,
    dimensional: null,
    aiPlug: false,
    selection: { Size: [], Length: [], Depth: [], Angle: [] },
    enabledCells: [],
    approvedSizes: [],
    rows: [],
    createdAt: SEED_DATE,
  },
];

export const SEED_POMS: IPom[] = [
  {
    id: "pom-0001",
    code: "0001",
    description: "body length from high point shoulder",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0036",
    code: "0036",
    description: "chest front, 2 cm under armhole",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0037",
    code: "0037",
    description: "chest back, 2 cm under armhole",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0040",
    code: "0040",
    description: "waist width, relaxed",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0112",
    code: "0112",
    description: "shoulder into front part",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0127",
    code: "0127",
    description: "armhole deep from high point shoulder",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0150",
    code: "0150",
    description: "sleeve length from shoulder point",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0210",
    code: "0210",
    description: "pocket width at opening",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-0211",
    code: "0211",
    description: "pocket height",
    active: true,
    createdAt: SEED_DATE,
  },
  {
    id: "pom-1102",
    code: "1102",
    description: "shaft height",
    active: false,
    createdAt: SEED_DATE,
  },
];

const graded = (base: number, step: number) =>
  Object.fromEntries(
    LETTER_RANGE.map((c, i) => [c, String(base + (i - 2) * step)])
  );

const row = (
  id: string,
  pom: IPom | undefined,
  values: Record<string, string>,
  extra: Partial<IMeasurementRow> = {}
): IMeasurementRow => ({
  id,
  kind: "pom",
  pomId: pom?.id,
  pomCode: pom?.code ?? "",
  description: pom?.description ?? "",
  specialDescription: "",
  comment: "",
  aiConnect: false,
  values,
  ...extra,
});

const pom = (code: string) => SEED_POMS.find((p) => p.code === code);

const tshirtRows = (prefix: string): IMeasurementRow[] => [
  row(`${prefix}-1`, pom("0001"), graded(72, 2), { aiConnect: true }),
  row(`${prefix}-2`, pom("0036"), graded(57, 3), { aiConnect: true }),
  row(`${prefix}-3`, pom("0037"), graded(56, 3)),
  row(`${prefix}-4`, pom("0112"), graded(14, 0.5), {
    comment: "follow sketch",
  }),
  row(`${prefix}-5`, pom("0127"), graded(23, 1)),
  {
    id: `${prefix}-div`,
    kind: "divider",
    pomCode: "",
    description: "Pocket",
    specialDescription: "",
    comment: "",
    aiConnect: false,
    values: {},
  },
  row(`${prefix}-6`, pom("0210"), graded(12, 0.5)),
  row(`${prefix}-7`, pom("0211"), graded(14, 0.5)),
];

const info = (overrides: Partial<ITemplateInfo> = {}): ITemplateInfo => ({
  pattern: "Ground Pattern",
  patternCode: "212632-01",
  style: "2175882",
  styleName: "",
  timescheduleTheme: "April 2026 (604)",
  branch: "Dhaka, BD01",
  productSuppliers: "2175882 Techno Design GmbH",
  description: "T-Shirt - Regular Fit",
  designer: "Mirjam Kuen",
  technician: "Md Shah Miran Munshi",
  merchandiser: "",
  patternMaker: "Leonie Karl",
  gradeRuleTemplate: "",
  patternOption: "",
  patternComment: "",
  revisionComment: "",
  comments:
    "Pls. use pattern: 130-GP-000-12-130-GTR-137\nFor shoulder seam position, please follow sketch!",
  ...overrides,
});

const GPR =
  "C.B. length: depending on collar height/hood\nchest: 57,5 cm\nwaist: 56 cm\nbottom: 57 cm\nshoulder: 54,5 cm\nmuscle width: 23 cm";

export const SEED_TEMPLATES: ISizeChartTemplate[] = [
  {
    id: "sct-132",
    name: "130-GP-000-12-130-GTX-132",
    category: "T-shirt",
    fit: "Raglan Fit",
    division: "Men",
    gprDescription: GPR,
    gprHistory: "ex pattern code: 130-DV-000-12-130-DTX-132",
    sizeRangeId: "sr-letter",
    status: "Approved",
    unit: "CM",
    info: info({ description: "T-Shirt - Raglan Fit" }),
    rows: tshirtRows("m132"),
    documents: [
      {
        id: "doc-132-1",
        name: "130-GP-000-12-130-GTX-132-ASSYST.zip",
        type: "ZIP",
        size: 482113,
        version: 1,
        description: "",
        createdAt: SEED_DATE,
      },
      {
        id: "doc-132-2",
        name: "1312GTX-132.DXF",
        type: "DXF",
        size: 120554,
        version: 1,
        description: "",
        createdAt: SEED_DATE,
      },
      {
        id: "doc-132-3",
        name: "1312GTX-132.RUL",
        type: "RUL",
        size: 8840,
        version: 1,
        description: "",
        createdAt: SEED_DATE,
      },
    ],
    createdAt: SEED_DATE,
  },
  {
    id: "sct-138",
    name: "130-GP-000-12-130-GTR-138",
    category: "T-shirt",
    fit: "Regular Fit",
    division: "Men",
    gprDescription: GPR.replace("57,5", "57").replace("54,5", "47"),
    gprHistory: "based on: 130-DV-000-12-130-DTRMDI32 (KM von Mess. Dut.)",
    sizeRangeId: "sr-letter",
    status: "Approved",
    unit: "CM",
    info: info(),
    rows: tshirtRows("m138"),
    documents: [
      {
        id: "doc-138-1",
        name: "130-GP-000-12-130-GTR-138.pdf",
        type: "PDF",
        size: 912000,
        version: 1,
        description: "Measurement sketch",
        createdAt: SEED_DATE,
      },
      {
        id: "doc-138-2",
        name: "1312GTR-138.DXF",
        type: "DXF",
        size: 99211,
        version: 1,
        description: "",
        createdAt: SEED_DATE,
      },
    ],
    createdAt: SEED_DATE,
  },
  {
    id: "sct-131",
    name: "350-GP-000-12-130-GTX-131",
    category: "T-shirt",
    fit: "Relaxed Fit",
    division: "Women",
    gprDescription: GPR,
    gprHistory: "based on: 130-GP-000-12-130-GTX-132",
    sizeRangeId: "sr-letter",
    status: "In Review",
    unit: "CM",
    info: info({
      description: "T-Shirt - Relaxed Fit",
      patternCode: "212632-02",
    }),
    rows: tshirtRows("w131").slice(0, 5),
    documents: [],
    createdAt: SEED_DATE,
  },
];

export const CATEGORY_OPTIONS = [
  "T-shirt",
  "Shirt",
  "Polo",
  "Pant",
  "Jeans",
  "Jacket",
  "Dress",
  "Skirt",
  "Hoodie",
];
export const FIT_OPTIONS = [
  "Regular Fit",
  "Raglan Fit",
  "Relaxed Fit",
  "Slim Fit",
  "Oversized Fit",
  "Straight Fit",
];
