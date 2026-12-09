/*
 * Bundled list of the medicines the Secretaria Municipal da Saúde (SMS) of Curitiba supplies through the Farmácia
 * Curitibana. Facts only (ADR 0001): name, strength, form and the condition printed next to an item. The SMS document
 * names municipal staff and has long prose; none of that is copied here.
 *
 * Source: Anexo 3 ("Lista de Medicamentos Padronizados na Farmácia Curitibana") of a 2026 SMS nursing document, a PDF
 * whose list pages are images. Each image is headed "v.4 - 28.02.2024": the 2026 document reproduces list v.4 of
 * 28.02.2024, so that is the list's own version and date (LIST_VERSION, LIST_DATE). The hand transcription, its second
 * independent check and the split rule are in docs/sources.md. The array keeps the printed order.
 *
 * Split rule: "condition" is the last parenthesis of the printed line, without its parentheses; "form" is the printed
 * form at the end of the rest; "strength" starts at the first number of the rest and "name" is what comes before it.
 * A part the line does not print is null. Text is as printed (accents, spacing and units included), even where the page
 * has a typo: Insulina NPH prints "distribuida" without its accent.
 */

export interface SusMedicine {
  name: string;
  strength: string | null;
  form: string | null;
  condition: string | null;
}

/** The list's own version, printed on every page of the annex. */
export const LIST_VERSION = "v.4";
/** The list's own date (28.02.2024), printed on every page of the annex. */
export const LIST_DATE = "2024-02-28";
/** The 2026 SMS document that reproduces the list as its Anexo 3 (PDF Last-Modified, 2026-06-03). */
export const DOCUMENT_YEAR = 2026;
/** Day the PDF was read and the list transcribed (and checked a second time). */
export const CHECKED_AT = "2026-12-09";
/** The PDF of the 2026 document (Anexo 3, pages 8 to 13). */
export const SOURCE_URL = "https://mid.curitiba.pr.gov.br/2026/00464535.pdf";
/** Where to get the medicines, in our words (facts from the annex's introduction: a SUS prescription, the unit's pharmacy). */
export const PICKUP =
  "Free at the pharmacy of a Curitiba unidade de saúde, with a prescription from a professional linked to the SUS. " +
  "Someone not yet followed by SUS Curitiba books an appointment at the unit where they are registered. Some items have " +
  "a condition (a protocol, a special request, an application at the unit) or are given out through another body.";

export const SUS_MEDICINES: readonly SusMedicine[] = [
  { name: "Aciclovir", strength: "200 mg", form: "comprimido", condition: "distribuído conforme protocolos da SMS Curitiba" },
  { name: "Ácido acetilsalicílico", strength: "100 mg", form: "comprimido", condition: null },
  { name: "Ácido fólico", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Ácido fólico", strength: "0,2 mg/mL", form: "gotas", condition: "distribuído conforme protocolo do Programa Mãe Curitibana Vale a Vida" },
  { name: "Ácido valpróico", strength: "250 mg", form: "cápsula", condition: null },
  { name: "Albendazol", strength: "400 mg", form: "comprimido", condition: null },
  { name: "Albendazol", strength: "40mg/mL", form: "suspensão oral", condition: null },
  { name: "Alendronato sódico", strength: "70 mg", form: "comprimido", condition: null },
  { name: "Amitriptilina", strength: "25 mg", form: "comprimido", condition: null },
  { name: "Amoxicilina", strength: "500 mg", form: "cápsula", condition: null },
  { name: "Amoxicilina", strength: "250 mg/5mL", form: "suspensão oral", condition: null },
  { name: "Amoxicilina + clavulanato de potássio", strength: "250mg/5mL + 62,5 mg/5mL", form: "suspensão oral", condition: "distribuído exclusivamente para crianças até 14 anos" },
  { name: "Anlodipino", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Atenolol", strength: "50 mg", form: "comprimido", condition: null },
  { name: "Azitromicina", strength: "600mg (40mg/mL)", form: "pó para suspensão oral", condition: "distribuído conforme protocolo da SMS Curitiba" },
  { name: "Azitromicina", strength: "500 mg", form: "comprimido", condition: "distribuído conforme protocolo da SMS Curitiba" },
  { name: "Beclometasona, dipropionato", strength: "250 mcg/dose", form: "aerossol", condition: null },
  { name: "Beclometasona, dipropionato", strength: "50 mcg/dose", form: "suspensão nasal aquosa", condition: null },
  { name: "Benzilpenicilina", strength: "1.200.000 UI", form: null, condition: "a aplicação do medicamento deve ocorrer na unidade de saúde" },
  { name: "Benzilpenicilina", strength: "600.000 UI", form: null, condition: "a aplicação do medicamento deve ocorrer na unidade de saúde" },
  { name: "Benzilpenicilina procaína", strength: "400.000 UI", form: null, condition: "a aplicação do medicamento deve ocorrer na unidade de saúde" },
  { name: "Budesonida", strength: "32 mcg/dose", form: "tópico nasal", condition: "distribuído exclusivamente para crianças até 14 anos" },
  { name: "Carbamazepina", strength: "200 mg", form: "comprimido", condition: null },
  { name: "Carbamazepina", strength: "20mg/ml", form: "suspensão oral", condition: null },
  { name: "Carbonato de cálcio", strength: "equivalente a 500 mg de cálcio + vitamina D 400 UI", form: "comprimido", condition: "através de solicitação especial conforme protocolo da SMS Curitiba" },
  { name: "Carbonato de cálcio", strength: "equivalente a 500 mg de cálcio", form: "comprimido", condition: "através de solicitação especial conforme protocolo da SMS Curitiba" },
  { name: "Carbonato de lítio", strength: "300 mg", form: "comprimido", condition: null },
  { name: "Carvedilol", strength: "25 mg", form: "comprimido", condition: null },
  { name: "Carvedilol", strength: "6,25 mg", form: "comprimido", condition: null },
  { name: "Cefalexina", strength: "500 mg", form: "cápsula", condition: "distribuído conforme protocolo da SMS Curitiba" },
  { name: "Cefalexina", strength: "250 mg/5 mL", form: "suspensão oral", condition: "distribuído exclusivamente para crianças até 14 anos e conforme protocolo da SMS Curitiba" },
  { name: "Ceftriaxona sódica", strength: "500 mg", form: "injetável", condition: "distribuído conforme protocolo da SMS Curitiba; a aplicação do medicamento deve ocorrer na unidade de saúde" },
  { name: "Clindamicina", strength: "300 mg", form: "cápsula", condition: "distribuído conforme protocolo da SMS Curitiba" },
  { name: "Cloreto de sódio", strength: "0,9%", form: "solução nasal", condition: null },
  { name: "Cloridrato de biperideno", strength: "2 mg", form: null, condition: "através de solicitação especial conforme protocolo da SMS Curitiba; para tratamento da Doença de Parkinson é distribuído através da Associação Paranaense de Portadores de Parkinsonismo" },
  { name: "Clorpromazina", strength: "100 mg", form: "comprimido", condition: null },
  { name: "Clorpromazina", strength: "25 mg", form: "comprimido", condition: null },
  { name: "Clorpromazina", strength: "40 mg/mL", form: "gotas", condition: null },
  { name: "Codeína", strength: "30 mg", form: "comprimido", condition: "adquirido pela SESA Paraná e distribuído pela SMS Curitiba" },
  { name: "Dexametasona", strength: "0,1%", form: "creme", condition: null },
  { name: "Dexametasona", strength: "4 mg", form: "comprimido", condition: null },
  { name: "Dexclorfeniramina", strength: "2 mg/5 mL", form: "solução oral", condition: null },
  { name: "Diazepam", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Digoxina", strength: "0,25 mg", form: "comprimido", condition: null },
  { name: "Dipirona", strength: "500 mg/mL", form: "gotas", condition: null },
  { name: "Dipirona", strength: "500 mg", form: "comprimido", condition: null },
  { name: "Doxazosina", strength: "2 mg", form: "comprimido", condition: null },
  { name: "Doxiciclina", strength: "100 mg", form: "comprimido", condition: "distribuído conforme protocolo da SMS Curitiba" },
  { name: "Enalapril", strength: "10 mg", form: "comprimido", condition: null },
  { name: "Enoxaparina", strength: "40 mg", form: "injetável", condition: "distribuído conforme protocolo do Programa Mãe Curitibana Vale a Vida através de solicitação especial" },
  { name: "Enoxaparina", strength: "20 mg", form: "injetável", condition: "distribuído conforme protocolo do Programa Mãe Curitibana Vale a Vida através de solicitação especial" },
  { name: "Eritromicina", strength: "250 mg/5 mL", form: "suspensão oral", condition: null },
  { name: "Espironolactona", strength: "100 mg", form: "comprimido", condition: null },
  { name: "Espironolactona", strength: "25 mg", form: "comprimido", condition: null },
  { name: "Estriol", strength: "1mg/g", form: "creme vaginal", condition: null },
  { name: "Fenitoína", strength: "100 mg", form: "comprimido", condition: null },
  { name: "Fenobarbital", strength: "100 mg", form: "comprimido", condition: null },
  { name: "Fenobarbital", strength: "40 mg/mL", form: "solução oral", condition: null },
  { name: "Finasterida", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Fluconazol", strength: "150 mg", form: "cápsula", condition: "distribuído conforme protocolos da SMS Curitiba" },
  { name: "Fluoxetina", strength: "20 mg", form: "cápsula", condition: null },
  { name: "Fosfomicina", strength: null, form: null, condition: "distribuído exclusivamente para gestantes do Programa Mãe Curitibana Vale a Vida" },
  { name: "Furosemida", strength: "40 mg", form: "comprimido", condition: null },
  { name: "Gabapentina", strength: "300 mg", form: "comprimido", condition: "adquirido pela SESA Paraná e distribuído pela SMS Curitiba" },
  { name: "Gliclazida", strength: "30 mg", form: "comprimido", condition: null },
  { name: "Haloperidol", strength: "1 mg", form: "comprimido", condition: null },
  { name: "Haloperidol", strength: "2 mg/mL", form: "gotas", condition: null },
  { name: "Haloperidol", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Hidroclorotiazida", strength: "25 mg", form: "comprimido", condition: null },
  { name: "Ibuprofeno", strength: "600 mg", form: "comprimido", condition: null },
  { name: "Imunoglobulina Anti Rh-D", strength: null, form: null, condition: "a aplicação do medicamento deverá ocorrer na unidade de saúde" },
  { name: "Insulina NPH de origem humana", strength: null, form: "frasco e caneta aplicadora", condition: "adquirida pelo MS e distribuida pela SMS Curitiba" },
  { name: "Insulina regular de origem humana", strength: "100 UI", form: "frasco e caneta aplicadora", condition: "adquirida pelo MS e distribuída pela SMS Curitiba" },
  { name: "Isossorbida", strength: "20 mg", form: "comprimido", condition: null },
  { name: "Itraconazol", strength: "100 mg", form: "comprimido", condition: "através de solicitação especial conforme protocolo" },
  { name: "Ivermectina", strength: "6 mg", form: "comprimido", condition: null },
  { name: "Levodopa", strength: "100 mg + benserazida 25 mg", form: "comprimido dispersível", condition: "medicamento distribuído através da Associação Paranaense de Portadores de Parkinsonismo - APPP" },
  { name: "Levodopa", strength: "100 mg + benserazida 25 mg", form: "cápsula de liberação prolongada", condition: "medicamento distribuído através da APPP" },
  { name: "Levodopa", strength: "100 mg + benserazida 25 mg", form: "comprimido", condition: "medicamento distribuído através da APPP" },
  { name: "Levodopa", strength: "200 mg + benserazida 50 mg", form: "comprimido", condition: "medicamento distribuído através da APPP" },
  { name: "Levodopa", strength: "250 mg + carbidopa 25 mg", form: "comprimido", condition: "medicamento distribuído através da APPP" },
  { name: "Levonorgestrel + etinilestradiol", strength: "0,15 mg + 0,03 mg", form: "drágea", condition: "adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Levonorgestrel", strength: "0,75 mg", form: "comprimido", condition: "adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Levotiroxina", strength: "100 mcg", form: "comprimido", condition: null },
  { name: "Levotiroxina", strength: "25 mcg", form: "comprimido", condition: null },
  { name: "Levotiroxina", strength: "50 mcg", form: "comprimido", condition: null },
  { name: "Lidocaína", strength: "2%", form: "gel", condition: null },
  { name: "Loratadina", strength: "10 mg", form: "comprimido", condition: null },
  { name: "Medroxiprogesterona, acetato", strength: "150 mg", form: "injetável", condition: "a aplicação do medicamento deverá ocorrer na unidade de saúde; adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Medroxiprogesterona (acetato) + estradiol (cipionato)", strength: "25 mg + 0,5 mg", form: "injetável", condition: "a aplicação do medicamento deverá ocorrer na unidade de saúde; adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Metformina", strength: "850 mg", form: "comprimido", condition: null },
  { name: "Metildopa", strength: "250 mg", form: "comprimido", condition: "distribuído exclusivamente para gestantes do Programa Mãe Curitibana Vale a Vida conforme protocolo da SMS Curitiba" },
  { name: "Metoclopramida", strength: "10 mg", form: "comprimido", condition: null },
  { name: "Metronidazol", strength: "250 mg", form: "comprimido", condition: null },
  { name: "Metronidazol", strength: "100mg/g", form: "creme vaginal bisnaga com aplicador", condition: null },
  { name: "Metronidazol", strength: "4%", form: "suspensão oral", condition: null },
  { name: "Miconazol, nitrato", strength: "2%", form: "creme vaginal bisnaga com aplicador", condition: null },
  { name: "Miconazol", strength: "2%", form: "creme dermatológico", condition: null },
  { name: "Nistatina", strength: "100.000 UI", form: "suspensão oral", condition: null },
  { name: "Nitrofurantoína", strength: "100 mg", form: "cápsula", condition: null },
  { name: "Noretisterona", strength: "0,35 mg", form: "drágea", condition: "adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Noretisterona, enantato + estradiol, valerato", strength: "50 mg + 5 mg", form: "injetável", condition: "a aplicação do medicamento deverá ocorrer na unidade de saúde; adquirido pelo MS e distribuído pela SMS Curitiba" },
  { name: "Omeprazol", strength: "20 mg", form: "comprimido", condition: null },
  { name: "Óxido de zinco + retinol + colecalciferol", strength: null, form: "pomada", condition: null },
  { name: "Paracetamol", strength: "200 mg/mL", form: "gotas", condition: null },
  { name: "Paracetamol", strength: "500 mg", form: "comprimido", condition: null },
  { name: "Permetrina", strength: "10 mg/mL", form: "loção", condition: null },
  { name: "Permetrina", strength: "50 mg/mL", form: "loção ou creme", condition: null },
  { name: "Piridoxina, cloridrato", strength: "40mg", form: "comprimido", condition: "para tratamento da Doença de Wilson; através de solicitação especial conforme protocolo" },
  { name: "Prednisona", strength: "20 mg", form: "comprimido", condition: null },
  { name: "Prednisona", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Prednisolona", strength: "3mg/mL", form: "solução oral", condition: "distribuído exclusivamente para crianças conforme protocolo da SMS Curitiba" },
  { name: "Propranolol", strength: "40 mg", form: "comprimido", condition: "distribuído para profilaxia de enxaqueca, varizes de esôfago, tremor essencial, tireotoxicose" },
  { name: "Sais para reidratação oral", strength: null, form: null, condition: null },
  { name: "Sinvastatina", strength: "20 mg", form: "comprimido", condition: null },
  { name: "Solução otológica (polimixina B + neomicina + fluocinolona + lidocaína)", strength: null, form: null, condition: null },
  { name: "Sulfametoxazol + trimetoprim", strength: "40 mg/ mL + 8 mg/ mL", form: "suspensão oral", condition: null },
  { name: "Sulfametoxazol + trimetoprim", strength: "400 mg + 80 mg", form: "comprimido", condition: null },
  { name: "Sulfato de zinco", strength: "20 mg", form: "comprimido", condition: "para tratamento da Doença de Wilson; através de solicitação especial conforme protocolo" },
  { name: "Sulfato de zinco", strength: "200 mcg/mL", form: "injetável", condition: "para tratamento da Doença de Wilson; através de solicitação especial conforme protocolo" },
  { name: "Sulfato ferroso", strength: "(40 mg de ferro elementar)", form: "comprimido", condition: null },
  { name: "Sulfato ferroso", strength: "125 mg/mL (25 mg de ferro elementar)", form: "solução oral", condition: null },
  { name: "Timolol", strength: "0,5%", form: "colírio", condition: null },
  { name: "Tobramicina", strength: null, form: "colírio", condition: null },
  { name: "Valproato de sódio", strength: "250 mg/5 mL", form: "suspensão oral", condition: null },
  { name: "Varfarina", strength: "5 mg", form: "comprimido", condition: null },
  { name: "Vitamina A + D", strength: null, form: "gotas", condition: "distribuído exclusivamente para crianças conforme protocolo da SMS Curitiba" },
  { name: "Vitamina B1", strength: "300 mg", form: "comprimido", condition: "distribuído conforme protocolo da SMS Curitiba" },
];
