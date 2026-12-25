import type { Locale } from '../i18n'

import { cityTimeZones, type CityTimeZone } from './timeZones'

const order: Locale[] = ['ja', 'en', 'es', 'pt', 'fr', 'de', 'hi']

// slug | time zone | names in the order above. Cities with their own page live
// in timeZones.ts.
const rows = `
osaka|Asia/Tokyo|大阪|Osaka|Osaka|Osaka|Osaka|Osaka|ओसाका
seoul|Asia/Seoul|ソウル|Seoul|Seúl|Seul|Séoul|Seoul|सियोल
beijing|Asia/Shanghai|北京|Beijing|Pekín|Pequim|Pékin|Peking|बीजिंग
shanghai|Asia/Shanghai|上海|Shanghai|Shanghái|Xangai|Shanghai|Shanghai|शंघाई
hong-kong|Asia/Hong_Kong|香港|Hong Kong|Hong Kong|Hong Kong|Hong Kong|Hongkong|हांगकांग
taipei|Asia/Taipei|台北|Taipei|Taipéi|Taipé|Taipei|Taipeh|ताइपे
manila|Asia/Manila|マニラ|Manila|Manila|Manila|Manille|Manila|मनीला
bangkok|Asia/Bangkok|バンコク|Bangkok|Bangkok|Bangkok|Bangkok|Bangkok|बैंकॉक
hanoi|Asia/Bangkok|ハノイ|Hanoi|Hanói|Hanói|Hanoï|Hanoi|हनोई
ho-chi-minh|Asia/Ho_Chi_Minh|ホーチミン|Ho Chi Minh City|Ciudad Ho Chi Minh|Cidade de Ho Chi Minh|Hô Chi Minh-Ville|Ho-Chi-Minh-Stadt|हो ची मिन्ह सिटी
jakarta|Asia/Jakarta|ジャカルタ|Jakarta|Yakarta|Jacarta|Jakarta|Jakarta|जकार्ता
bali|Asia/Makassar|バリ島|Bali|Bali|Bali|Bali|Bali|बाली
kuala-lumpur|Asia/Kuala_Lumpur|クアラルンプール|Kuala Lumpur|Kuala Lumpur|Kuala Lumpur|Kuala Lumpur|Kuala Lumpur|कुआलालंपुर
delhi|Asia/Kolkata|デリー|Delhi|Delhi|Délhi|Delhi|Delhi|दिल्ली
bengaluru|Asia/Kolkata|ベンガルール|Bengaluru|Bangalore|Bangalore|Bangalore|Bengaluru|बेंगलुरु
kathmandu|Asia/Kathmandu|カトマンズ|Kathmandu|Katmandú|Catmandu|Katmandou|Kathmandu|काठमांडू
dhaka|Asia/Dhaka|ダッカ|Dhaka|Daca|Daca|Dacca|Dhaka|ढाका
karachi|Asia/Karachi|カラチ|Karachi|Karachi|Carachi|Karachi|Karatschi|कराची
dubai|Asia/Dubai|ドバイ|Dubai|Dubái|Dubai|Dubaï|Dubai|दुबई
riyadh|Asia/Riyadh|リヤド|Riyadh|Riad|Riade|Riyad|Riad|रियाद
doha|Asia/Qatar|ドーハ|Doha|Doha|Doha|Doha|Doha|दोहा
tel-aviv|Asia/Jerusalem|テルアビブ|Tel Aviv|Tel Aviv|Tel Aviv|Tel-Aviv|Tel Aviv|तेल अवीव
istanbul|Europe/Istanbul|イスタンブール|Istanbul|Estambul|Istambul|Istanbul|Istanbul|इस्तांबुल
moscow|Europe/Moscow|モスクワ|Moscow|Moscú|Moscou|Moscou|Moskau|मॉस्को
kyiv|Europe/Kiev|キーウ|Kyiv|Kiev|Kiev|Kyiv|Kiew|कीव
athens|Europe/Athens|アテネ|Athens|Atenas|Atenas|Athènes|Athen|एथेंस
helsinki|Europe/Helsinki|ヘルシンキ|Helsinki|Helsinki|Helsinque|Helsinki|Helsinki|हेलसिंकी
stockholm|Europe/Stockholm|ストックホルム|Stockholm|Estocolmo|Estocolmo|Stockholm|Stockholm|स्टॉकहोम
copenhagen|Europe/Copenhagen|コペンハーゲン|Copenhagen|Copenhague|Copenhague|Copenhague|Kopenhagen|कोपेनहेगन
oslo|Europe/Oslo|オスロ|Oslo|Oslo|Oslo|Oslo|Oslo|ओस्लो
warsaw|Europe/Warsaw|ワルシャワ|Warsaw|Varsovia|Varsóvia|Varsovie|Warschau|वारसॉ
prague|Europe/Prague|プラハ|Prague|Praga|Praga|Prague|Prag|प्राग
vienna|Europe/Vienna|ウィーン|Vienna|Viena|Viena|Vienne|Wien|वियना
zurich|Europe/Zurich|チューリッヒ|Zurich|Zúrich|Zurique|Zurich|Zürich|ज़्यूरिख
munich|Europe/Berlin|ミュンヘン|Munich|Múnich|Munique|Munich|München|म्यूनिख
rome|Europe/Rome|ローマ|Rome|Roma|Roma|Rome|Rom|रोम
milan|Europe/Rome|ミラノ|Milan|Milán|Milão|Milan|Mailand|मिलान
barcelona|Europe/Madrid|バルセロナ|Barcelona|Barcelona|Barcelona|Barcelone|Barcelona|बार्सिलोना
amsterdam|Europe/Amsterdam|アムステルダム|Amsterdam|Ámsterdam|Amsterdã|Amsterdam|Amsterdam|एम्स्टर्डम
brussels|Europe/Brussels|ブリュッセル|Brussels|Bruselas|Bruxelas|Bruxelles|Brüssel|ब्रसेल्स
dublin|Europe/Dublin|ダブリン|Dublin|Dublín|Dublin|Dublin|Dublin|डबलिन
lisbon|Europe/Lisbon|リスボン|Lisbon|Lisboa|Lisboa|Lisbonne|Lissabon|लिस्बन
reykjavik|Atlantic/Reykjavik|レイキャビク|Reykjavik|Reikiavik|Reykjavík|Reykjavik|Reykjavík|रेक्याविक
cairo|Africa/Cairo|カイロ|Cairo|El Cairo|Cairo|Le Caire|Kairo|काहिरा
casablanca|Africa/Casablanca|カサブランカ|Casablanca|Casablanca|Casablanca|Casablanca|Casablanca|कासाब्लांका
lagos|Africa/Lagos|ラゴス|Lagos|Lagos|Lagos|Lagos|Lagos|लागोस
nairobi|Africa/Nairobi|ナイロビ|Nairobi|Nairobi|Nairóbi|Nairobi|Nairobi|नैरोबी
johannesburg|Africa/Johannesburg|ヨハネスブルグ|Johannesburg|Johannesburgo|Joanesburgo|Johannesburg|Johannesburg|जोहान्सबर्ग
honolulu|Pacific/Honolulu|ホノルル|Honolulu|Honolulu|Honolulu|Honolulu|Honolulu|होनोलूलू
anchorage|America/Anchorage|アンカレッジ|Anchorage|Anchorage|Anchorage|Anchorage|Anchorage|एंकोरेज
los-angeles|America/Los_Angeles|ロサンゼルス|Los Angeles|Los Ángeles|Los Angeles|Los Angeles|Los Angeles|लॉस एंजिल्स
san-francisco|America/Los_Angeles|サンフランシスコ|San Francisco|San Francisco|São Francisco|San Francisco|San Francisco|सैन फ़्रांसिस्को
seattle|America/Los_Angeles|シアトル|Seattle|Seattle|Seattle|Seattle|Seattle|सिएटल
las-vegas|America/Los_Angeles|ラスベガス|Las Vegas|Las Vegas|Las Vegas|Las Vegas|Las Vegas|लास वेगास
vancouver|America/Vancouver|バンクーバー|Vancouver|Vancouver|Vancouver|Vancouver|Vancouver|वैंकूवर
denver|America/Denver|デンバー|Denver|Denver|Denver|Denver|Denver|डेनवर
chicago|America/Chicago|シカゴ|Chicago|Chicago|Chicago|Chicago|Chicago|शिकागो
houston|America/Chicago|ヒューストン|Houston|Houston|Houston|Houston|Houston|ह्यूस्टन
toronto|America/Toronto|トロント|Toronto|Toronto|Toronto|Toronto|Toronto|टोरंटो
boston|America/New_York|ボストン|Boston|Boston|Boston|Boston|Boston|बोस्टन
washington|America/New_York|ワシントンD.C.|Washington, D.C.|Washington D. C.|Washington, D.C.|Washington|Washington, D.C.|वॉशिंगटन डी॰सी॰
miami|America/New_York|マイアミ|Miami|Miami|Miami|Miami|Miami|मियामी
mexico-city|America/Mexico_City|メキシコシティ|Mexico City|Ciudad de México|Cidade do México|Mexico|Mexiko-Stadt|मेक्सिको सिटी
bogota|America/Bogota|ボゴタ|Bogotá|Bogotá|Bogotá|Bogota|Bogotá|बोगोटा
lima|America/Lima|リマ|Lima|Lima|Lima|Lima|Lima|लीमा
santiago|America/Santiago|サンティアゴ|Santiago|Santiago de Chile|Santiago|Santiago|Santiago de Chile|सैंटियागो
buenos-aires|America/Argentina/Buenos_Aires|ブエノスアイレス|Buenos Aires|Buenos Aires|Buenos Aires|Buenos Aires|Buenos Aires|ब्यूनस आयर्स
rio-de-janeiro|America/Sao_Paulo|リオデジャネイロ|Rio de Janeiro|Río de Janeiro|Rio de Janeiro|Rio de Janeiro|Rio de Janeiro|रियो डी जेनेरो
melbourne|Australia/Melbourne|メルボルン|Melbourne|Melbourne|Melbourne|Melbourne|Melbourne|मेलबर्न
brisbane|Australia/Brisbane|ブリスベン|Brisbane|Brisbane|Brisbane|Brisbane|Brisbane|ब्रिस्बेन
perth|Australia/Perth|パース|Perth|Perth|Perth|Perth|Perth|पर्थ
auckland|Pacific/Auckland|オークランド|Auckland|Auckland|Auckland|Auckland|Auckland|ऑकलैंड
guam|Pacific/Guam|グアム|Guam|Guam|Guam|Guam|Guam|गुआम
`

const extraCities: CityTimeZone[] = rows
  .trim()
  .split('\n')
  .map((row) => {
    const [slug = '', timeZone = '', ...names] = row.split('|')
    return {
      slug,
      timeZone,
      names: Object.fromEntries(
        order.map((locale, index) => [locale, names[index] ?? ''])
      ) as Record<Locale, string>,
    }
  })

export const cityCatalog: CityTimeZone[] = [...cityTimeZones, ...extraCities]

const citiesBySlug = new Map(cityCatalog.map((city) => [city.slug, city]))

export function hasCityPage(slug: string): boolean {
  return cityTimeZones.some((city) => city.slug === slug)
}

function cityFromTimeZone(timeZone: string): CityTimeZone {
  const name = (timeZone.split('/').at(-1) ?? timeZone).replaceAll('_', ' ')
  return {
    slug: timeZone,
    timeZone,
    names: Object.fromEntries(order.map((locale) => [locale, name])) as Record<
      Locale,
      string
    >,
  }
}

function supportedTimeZones(): string[] {
  return typeof Intl.supportedValuesOf === 'function'
    ? Intl.supportedValuesOf('timeZone')
    : []
}

// An id is a catalog slug, or a time zone name for anywhere else.
export function resolveCity(id: string): CityTimeZone | null {
  return (
    citiesBySlug.get(id) ??
    (id.includes('/') && supportedTimeZones().includes(id)
      ? cityFromTimeZone(id)
      : null)
  )
}

function normalize(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('_', ' ')
    .trim()
}

export function searchCities(
  query: string,
  locale: Locale,
  limit = 60
): CityTimeZone[] {
  const wanted = normalize(query)
  if (!wanted) return cityCatalog.slice(0, limit)

  const matches = (city: CityTimeZone) =>
    [city.names[locale], city.names.en].some((text) =>
      normalize(text).includes(wanted)
    )

  const known = cityCatalog.filter(matches)
  const knownNames = new Set(known.map((city) => normalize(city.names.en)))
  const others = supportedTimeZones()
    .map(cityFromTimeZone)
    .filter(
      (city) => matches(city) && !knownNames.has(normalize(city.names.en))
    )

  return [...known, ...others].slice(0, limit)
}
