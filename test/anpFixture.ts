import { fixture } from "./helpers.js";

/** Synthetic ANP layout (invented stations); it plants a company name and a CNPJ that must never be kept. */
export const CSV = fixture("anp/synthetic.csv");
/** Planted company names, CNPJ (formatted and digits) and CEP: none may appear in any output. */
export const PLANTED = ["AUTO POSTO SINTETICO PLANTADO", "98.765.432/0001-10", "98765432000110", "80000-001", "REVENDA GAS FICTICIA"];
