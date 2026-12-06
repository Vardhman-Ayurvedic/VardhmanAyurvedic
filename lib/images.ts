const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const img = {
  heroDropper: u("1608571423902-eed4a5ad8108"),
  spiceShop: u("1532336414038-cf19250c5757"),
  spicesSpread: u("1596040033229-a9821ebd058d"),
  spiceSpoonsDark: u("1509358271058-acd22cc93898"),
  powderSpoons: u("1606914469633-bd39206ea739"),
  powderScoop: u("1610725664285-7c57e6eeac3f"),
  driedHerbs: u("1615485500704-8e990f9900f7"),
  honeyJar: u("1558642452-9d2a7deb7f62"),
  herbalTeaPot: u("1564890369478-c89ca6d9cde9"),
  herbalTea: u("1594631252845-29fc4cc8cde9"),
  juices: u("1622597467836-f3285f2131b8"),
  oilDropper: u("1515377905703-c4788e51af15"),
  massage: u("1611073615830-9f76902c10fe"),
  skincareSand: u("1556228578-8c89e6adf883"),
  skincareSet: u("1598440947619-2c35fc9aa908"),
  creamTube: u("1620916566398-39f1143ab7be"),
  spaProducts: u("1540555700478-4be289fbecef"),
  plantWhite: u("1501004318641-b39e6451bec6"),
  jungleLeaves: u("1470058869958-2a77ade41c02"),
  denseLeaves: u("1518531933037-91b2f5f229cc"),
  tree: u("1502082553048-f009c37129b9"),
  yoga: u("1544367567-0f2fcb009e0b"),
  spiceJar: u("1505576399279-565b52d4ac71"),
} as const;

// Sized URL for stock photos; uploaded or imported photos are used as they are.
export function photo(src: string, w = 1200) {
  if (!src) return src;
  return src.startsWith("https://images.unsplash.com/") && !src.includes("?") ? `${src}?auto=format&fit=crop&w=${w}&q=72` : src;
}
