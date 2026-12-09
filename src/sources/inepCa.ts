import { X509Certificate } from "node:crypto";
import { getCACertificates } from "node:tls";

/*
 * The one extra CA of this server (SPEC.md, school_ideb). download.inep.gov.br sends only its leaf certificate
 * (CN=*.inep.gov.br), so a client that does not fetch missing intermediates (Node, curl) cannot build the chain. This is
 * INEP's public intermediate, added only to the trust list of the requests to that host (src/sources/ideb.ts), next to
 * Node's default roots: the chain still has to end at a root Node trusts (GlobalSign Root R46). Verification is never
 * turned off. When INEP moves to another intermediate the download fails, and school_ideb answers source_unavailable
 * with INEP_TLS_NOTE; a new release must bundle the new one. Recorded in docs/sources.md.
 */

/** The certificate's own "CA Issuers" (AIA) address, in INEP's leaf; fetched 2026-12-09. */
export const INEP_INTERMEDIATE_SOURCE = "http://secure.globalsign.com/cacert/rnpicpedugr46ovtlsca2025.crt";
export const INEP_INTERMEDIATE_SUBJECT = "CN=RNP ICPEdu GR46 OV TLS CA 2025";
/** SHA-256 of the DER bytes, as `openssl x509 -fingerprint -sha256` prints it. */
export const INEP_INTERMEDIATE_SHA256 =
  "E1:07:47:D4:DA:7B:AB:09:CB:A9:95:2F:01:9D:35:34:CB:9F:BA:07:0B:F1:3D:87:91:B1:69:9C:D2:FF:59:DD";
/** notAfter. */
export const INEP_INTERMEDIATE_EXPIRES = "2030-11-19T00:00:00.000Z";

export const INEP_INTERMEDIATE_PEM = `
-----BEGIN CERTIFICATE-----
MIIGnjCCBIagAwIBAgIRAISsNxNp8rOJbBB1nGV+D9EwDQYJKoZIhvcNAQEMBQAw
RjELMAkGA1UEBhMCQkUxGTAXBgNVBAoTEEdsb2JhbFNpZ24gbnYtc2ExHDAaBgNV
BAMTE0dsb2JhbFNpZ24gUm9vdCBSNDYwHhcNMjUxMTE5MDMyNzU1WhcNMzAxMTE5
MDAwMDAwWjBpMQswCQYDVQQGEwJCUjExMC8GA1UEChMoUkVERSBOQUNJT05BTCBE
RSBFTlNJTk8gRSBQRVNRVUlTQSAtIFJOUDEnMCUGA1UEAxMeUk5QIElDUEVkdSBH
UjQ2IE9WIFRMUyBDQSAyMDI1MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKC
AgEAqBd4pyjCSQPAFcGq8km8PmRE/BoAJdPvYWKz6gr6x4sXfY40iCWxWLgZkGuN
+OwfXRmCXC1hIb2/WWf8Nl92SSfTb/J0D7KVSksnTrXtxyxXSaEnlKEVKltoTVSC
yEop+pZf6SwuK0l66xvmM9dt/xGgngIvpeaxIIMAAgNDp52PlSrJh5IKzD/FJ4s0
Rq9Aiz3bXLYXCMCa+8WSSVfxJWYgK9IdrTAsu1T24c+xj9TvMcbUgzTDZLhvsRwj
FcY332r9XszFkDqZxCSnjb/ztYa5jFrNGGHlmygMUmBCHGqcsqet/trLKjtaGoqO
JwD0Kk/FAsqF4aGUH7hwIwRuD6ce4BjmPbv870jGdhlRyaMITLbP1YwPDOuoRkrI
utjL30dyHZWiJq1WuYbcgWODH8QwF5BUyxdHpGsv/QL2GXn/Z+GFgdO+4dBnGz7S
AokPYKmMQwKdyn3hzNgShDSFq0sj+vhT3fAXSlth1xjCvdDz+ttccinn71FV5Ahu
S4n9gw8RmSlJoYhr1pzn4Aryi6+31gJVPA8UyTfVh9MbBi7BqPmMnYeZYj7Pr6o0
k8wsz5RA+HL5AbS1QouWcFFe4LEKWqXh67xFONVfi1bO/Y31mDU3fhSzW8tx6bkm
s7N2YunWsPgrOGTcBKbrQTseAShEamJoenImGL4fbP8zZF8CAwEAAaOCAWIwggFe
MA4GA1UdDwEB/wQEAwIBhjATBgNVHSUEDDAKBggrBgEFBQcDATASBgNVHRMBAf8E
CDAGAQH/AgEAMB0GA1UdDgQWBBSUsMlPweBs787GK2yztMsiinZJtzAfBgNVHSME
GDAWgBQDXKtzgYeozLCm1ZTiNpZJ/wWZLDB7BggrBgEFBQcBAQRvMG0wLgYIKwYB
BQUHMAGGImh0dHA6Ly9vY3NwLmdsb2JhbHNpZ24uY29tL3Jvb3RyNDYwOwYIKwYB
BQUHMAKGL2h0dHA6Ly9zZWN1cmUuZ2xvYmFsc2lnbi5jb20vY2FjZXJ0L3Jvb3Ry
NDYuY3J0MDYGA1UdHwQvMC0wK6ApoCeGJWh0dHA6Ly9jcmwuZ2xvYmFsc2lnbi5j
b20vcm9vdHI0Ni5jcmwwLgYDVR0gBCcwJTAIBgZngQwBAgIwDAYKKwYBBAGgMgoB
AjALBgkrBgEEAaAyARQwDQYJKoZIhvcNAQEMBQADggIBABAGOWuTA3iFMqABnBPR
rb1YNwcRqQE1Tvz+9f7a0YUWk+wNH3yPVAqd3i9abWtRT6nNBpu49XNAqWSebXpR
9J5Im5NJruhYxqtd5c6Y04GdoS/JSh6HmJxiBS2Tv5E+Z9yqkBgt41VhxszYEbus
qL/56foMry+EWvXRJ0nA9P0GxdFmbTD4DkLFq++E15FBeRf7uRGUe46bZN345OQ7
jhN2eZwpHzIwTrfaPwHxkFThXU8KPgClmq77JJ/NzlAAPEjpr+TF6K17lzBZS1o1
Lrk+EFDOGVGc0Ncad7JcFldwmLd0C9B73jq0t5opQcl/u1wdIanosZ418vCJp25K
QW1BCDCHenf+6mA2VptyuywHcDqM75rSGi5wxbE4IxkMxrl89HsQKfRSJbDT/0v5
gGlMw/UaCMP6O/4nwHrmXQJ2CVS7M4ucbUbm+ZSqOWgkDCTVvXyyIzWFpWxMk7UH
XBTei1qG19/PbShKTgYcgod0ReTr4osyARZ5T7jZqe8UKW1DUXcVasukATKryagk
NRRjRmM9YasyVMO3SVhTFp49aqAe173TKd2yatDmxlvB9s5fZ5pz5ptdyQFTyv+N
yLDZd5PHiO/JWBFL3g2XVFgKmDVlKsBkqLs/NR18/RWv0d7YKTVVfhc64gdXQAMt
Lyso4S/KfU1hV0inHITEfil4
-----END CERTIFICATE-----
`.trim();

/** INEP_INTERMEDIATE_PEM, checked once: the bytes must hash to INEP_INTERMEDIATE_SHA256. */
function checkedIntermediate(): string {
  const cert = new X509Certificate(INEP_INTERMEDIATE_PEM);
  if (cert.fingerprint256 !== INEP_INTERMEDIATE_SHA256) throw new Error("bundled INEP intermediate does not match its fingerprint");
  return INEP_INTERMEDIATE_PEM;
}

/**
 * The trust list for download.inep.gov.br only: Node's default CA set (its bundled Mozilla roots, plus
 * NODE_EXTRA_CA_CERTS or the system store when the user enabled them) and the INEP intermediate.
 */
export function inepTrustedCas(): string[] {
  return [...getCACertificates("default"), checkedIntermediate()];
}

/** True once the bundled intermediate has expired: the download is not tried, the answer is source_unavailable. */
export function inepIntermediateExpired(now = Date.now()): boolean {
  return now >= Date.parse(INEP_INTERMEDIATE_EXPIRES);
}

export const INEP_TLS_NOTE =
  "INEP's download server sends an incomplete certificate chain, and its certificate no longer chains to the " +
  "intermediate this version bundles (RNP ICPEdu GR46 OV TLS CA 2025). This server never skips certificate checks; " +
  "a new CuritibAI release is needed. The data is on INEP's results page.";
