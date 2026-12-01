import { CareType, ICareLabel, IGeneralInfo } from "@/src/types/careLabel";

let code = 10;
const icon = (careType: CareType, name: string, symbol: string, german: string): ICareLabel => ({
  id: `cl-${++code}`,
  name,
  careType,
  purpose: "Icon",
  code: String(code),
  symbol,
  german,
  english: name,
  active: true,
});
const text = (careType: CareType, name: string, german: string): ICareLabel => ({
  id: `cl-${++code}`,
  name,
  careType,
  purpose: "Text",
  code: String(code),
  symbol: "",
  german,
  english: name,
  active: true,
});

export const SEED_CARE_LABELS: ICareLabel[] = [
  icon("Wash", "Machine wash 30°C", "30", "Maschinenwäsche 30°C"),
  icon("Wash", "Machine wash 30°C mild", "30-mild", "Schonwaschgang 30°C"),
  icon("Wash", "Machine wash 40°C", "40", "Maschinenwäsche 40°C"),
  icon("Wash", "Machine wash 60°C", "60", "Maschinenwäsche 60°C"),
  icon("Wash", "Hand wash", "hand", "Handwäsche"),
  icon("Wash", "Do not wash", "no", "Nicht waschen"),
  icon("Bleach", "Any bleach allowed", "any", "Bleichen erlaubt"),
  icon("Bleach", "Only oxygen bleach allowed", "oxygen", "Nur Sauerstoffbleiche"),
  icon("Bleach", "Do not bleach", "no", "Nicht bleichen"),
  icon("Dry", "Normal drying process", "normal", "Normale Trocknung"),
  icon("Dry", "Mild drying processes", "mild", "Schonende Trocknung"),
  icon("Dry", "Do not tumble dry", "no", "Nicht im Trockner trocknen"),
  icon("Dry", "Line dry", "line", "Leinentrocknung"),
  icon("Iron", "Iron at low temperature", "1", "Bügeln bei niedriger Temperatur"),
  icon("Iron", "Iron at moderate temperature", "2", "Bügeln bei mittlerer Temperatur"),
  icon("Iron", "Iron at high temperature", "3", "Bügeln bei hoher Temperatur"),
  icon("Iron", "Do not iron", "no", "Nicht bügeln"),
  icon("Dry Clean", "Professional dry cleaning (P)", "P", "Chemische Reinigung (P)"),
  icon("Dry Clean", "Mild dry cleaning (P)", "P-mild", "Schonende chemische Reinigung (P)"),
  icon("Dry Clean", "Professional dry cleaning (F)", "F", "Chemische Reinigung (F)"),
  icon("Dry Clean", "Do not dry-clean", "no", "Nicht chemisch reinigen"),
  text("Wash Text", "Use colour detergent", "Buntwaschmittel verwenden"),
  text("Wash Text", "Wash and iron inside out", "Von Links waschen und bügeln"),
  text("Wash Text", "Wash with similar colors", "Mit farbähnlichen Textilien waschen"),
  text("Wash Text", "Wash separately before first use", "Vor dem ersten Tragen separat waschen"),
  text("Dry Text", "Pull into shape after washing", "Nach dem Waschen in Form ziehen"),
  text("Dry Text", "Dry flat", "Liegend trocknen"),
  text("Iron Text", "Do not iron on print", "Druck nicht bügeln"),
  text("Iron Text", "Iron with damp cloth", "Mit feuchtem Tuch bügeln"),
  text("Dry Clean Text", "Professional cleaning only", "Nur professionelle Reinigung"),
  text("Special Care Label", "Remove belt before washing", "Gürtel vor dem Waschen entfernen"),
];

export const SEED_GENERAL_INFO: IGeneralInfo[] = [
  { id: "gi-1", name: "Designed in Germany", infoType: "Origin", purpose: "Text", code: "G01" },
  { id: "gi-2", name: "Familie Munshi UG, Robert Dißmann str.10, 65936 Frankfurt, Germany", infoType: "Address", purpose: "Text", code: "G02" },
  { id: "gi-3", name: "Made in Bangladesh", infoType: "Origin", purpose: "Text", code: "G03" },
];
