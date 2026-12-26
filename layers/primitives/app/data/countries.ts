// The countries of <FormInput type="tel">: each ISO 3166-1 alpha-2 code with its
// calling code. Names come from Intl.DisplayNames, in the input's locale, so
// none are stored here. Members of the North American plan (+1) other than the
// United States and Canada list their area codes after a dot, so a pasted
// +1 876… shows Jamaica; the area code stays part of the number, and the calling
// code they share is 1. The list follows the ITU
// numbering plan: an entry means its numbers have their own calling code, not
// a stance on its status. PRIMARY below is the same: it picks the country
// that runs a shared plan.
const CALLING_CODES =
  'AD376 AE971 AF93 AG1.268 AI1.264 AL355 AM374 AO244 AR54 AS1.684 AT43 AU61 ' +
  'AW297 AX358 AZ994 BA387 BB1.246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 ' +
  'BL590 BM1.441 BN673 BO591 BQ599 BR55 BS1.242 BT975 BW267 BY375 BZ501 CA1 ' +
  'CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 ' +
  'CV238 CW599 CX61 CY357 CZ420 DE49 DJ253 DK45 DM1.767 DO1.809.829.849 ' +
  'DZ213 EC593 ' +
  'EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 ' +
  'GB44 GD1.473 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 ' +
  'GR30 GT502 GU1.671 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 ' +
  'IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44 JM1.658.876 JO962 JP81 ' +
  'KE254 KG996 KH855 KI686 KM269 KN1.869 KP850 KR82 KW965 KY1.345 KZ7 LA856 ' +
  'LB961 LC1.758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 ' +
  'MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1.670 MQ596 ' +
  'MR222 MS1.664 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 ' +
  'NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 ' +
  'PG675 PH63 PK92 PL48 PM508 PR1.787.939 PS970 PT351 PW680 PY595 QA974 ' +
  'RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 ' +
  'SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1.721 SY963 ' +
  'SZ268 TC1.649 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 ' +
  'TT1.868 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1.784 VE58 ' +
  'VG1.284 VI1.340 VN84 ' +
  'VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263'

export interface Country {
  // ISO 3166-1 alpha-2, upper case
  code: string
  // The calling code without its +
  dial: string
  // +1 members: the area codes that tell them apart
  areas?: string[]
}

export const COUNTRIES: Country[] = CALLING_CODES.split(' ').map(entry => {
  const [dial, ...areas] = entry.slice(2).split('.')
  const country = { code: entry.slice(0, 2), dial: dial! }
  return areas.length ? { ...country, areas } : country
})

// What an international number of the country can start with
export const prefixesOf = ({ dial, areas }: Country) =>
  areas ? areas.map(area => dial + area) : [dial]

// The country a shared calling code means when nothing else decides
const PRIMARY = new Set([
  'US',
  'RU',
  'GB',
  'NO',
  'AU',
  'IT',
  'MA',
  'RE',
  'FI',
  'GP',
  'CW',
])

// Countries whose numbers keep their leading 0 after the calling code, +39 06…,
// not +39 6…: those with no trunk prefix whose numbers can start with 0. From
// the metadata of Google's libphonenumber.
const KEEPS_LEADING_ZERO = new Set(
  'BF BJ BW BZ CG CI FJ GA IT MO NC NE NO PA QA SJ SM SZ TJ TO VA'.split(' '),
)

// 🇧🇪 from BE: two regional indicator symbols. Windows shows the two letters
// instead, unless the site loads a flag font.
export const flag = (code: string) =>
  String.fromCodePoint(
    ...[...code.toUpperCase()].map(letter => 0x1f1a5 + letter.charCodeAt(0)),
  )

// The country of an international number's digits (without its +), and the
// digits after its calling code. The longest match, area code included, wins;
// among countries that share it, the ones in `prefer` come first, in their
// order.
export const findCountry = (
  digits: string,
  countries: Country[],
  prefer: (string | undefined)[] = [],
): { country: Country; rest: string } | undefined => {
  const matches = countries.flatMap(country =>
    prefixesOf(country)
      .filter(prefix => digits.startsWith(prefix))
      .map(prefix => ({ country, length: prefix.length })),
  )
  if (!matches.length) return undefined

  const longest = Math.max(...matches.map(match => match.length))
  const candidates = matches
    .filter(match => match.length === longest)
    .map(match => match.country)
  const country =
    prefer
      .map(code => candidates.find(candidate => candidate.code === code))
      .find(Boolean) ??
    candidates.find(candidate => PRIMARY.has(candidate.code)) ??
    candidates[0]!

  return { country, rest: digits.slice(country.dial.length) }
}

// Trunk prefixes other than 0, dialled before a number inside its country, with
// the length of what follows the calling code. The length tells the prefix from
// a number that starts the same way, such as Russia's 800 numbers. From the
// metadata of Google's libphonenumber.
const TRUNKS: Record<string, { prefixes: string[]; length: number }> = {
  BY: { prefixes: ['80'], length: 9 },
  KZ: { prefixes: ['8'], length: 10 },
  LT: { prefixes: ['8'], length: 8 },
  MH: { prefixes: ['1'], length: 7 },
  RU: { prefixes: ['8'], length: 10 },
  TM: { prefixes: ['8'], length: 8 },
}
const NORTH_AMERICA = { prefixes: ['1'], length: 10 }

// The digits after the calling code: 0470 12 34 56 in Belgium is 470123456,
// and 1 415 555 2671 in the United States is 4155552671
export const nationalDigits = (national: string, code: string) => {
  const digits = national.replace(/\D/g, '')
  // Hungary's 06 needs no length: no number starts with 0 there
  if (code === 'HU' && digits.startsWith('06')) return digits.slice(2)

  const dial = COUNTRIES.find(country => country.code === code)?.dial
  const trunk = TRUNKS[code] ?? (dial === '1' ? NORTH_AMERICA : undefined)
  const prefix = trunk?.prefixes.find(
    prefix =>
      digits.startsWith(prefix) &&
      digits.length === prefix.length + trunk.length,
  )
  if (prefix) return digits.slice(prefix.length)

  return KEEPS_LEADING_ZERO.has(code) ? digits : digits.replace(/^0/, '')
}
