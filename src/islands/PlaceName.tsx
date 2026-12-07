/** Nom d'un lieu. Un nom latin dans une page RTL est isole en ltr ; la langue du nom vient de la config. */
export default function PlaceName({ name, latin, latinLang }: { name: string; latin: boolean; latinLang: string }) {
  return latin ? <bdi dir="ltr" lang={latinLang}>{name}</bdi> : <>{name}</>
}
