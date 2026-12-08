import { defineField, defineType, type Rule } from "sanity"
// source unique des services : config/services.json (labels d'affichage = messages i18n du front)
import servicesRaw from "../../config/services.json"
import categoriesRaw from "../../config/categories.json"
import zonesRaw from "../../config/zones.json"
import languagesRaw from "../../config/languages.json"

/** Donnees du site (config), jamais de liste en dur dans le schema. */
const categories = (categoriesRaw as { categories: { id: string; short: Record<string, string> }[] }).categories
  .map((c) => ({ value: c.id, title: c.short?.fr ?? c.id }))
const zones = (zonesRaw as { zones: { id: string; label: string; bbox: { minLat: number; maxLat: number; minLng: number; maxLng: number } }[] }).zones
const zoneOptions = zones.map((z) => ({ value: z.id, title: z.label }))
const zoneBbox = Object.fromEntries(zones.map((z) => [z.id, z.bbox]))

/** Categorie qui porte les champs hotel (etoiles, a partir de, services) : donnee de config/categories.json (hotelFields), jamais en dur. */
const hotelCategoryId = (categoriesRaw as { categories: { id: string; hotelFields?: boolean }[] }).categories.find((c) => c.hotelFields)?.id

/** Langues du nom : chaque nameField non null + "latin" (nameField null), depuis config/languages.json. */
const nameLangs = [{ id: "latin", title: "Nom latin" }]
for (const l of (languagesRaw as { languages: { nameField: string | null; nativeName: string; active: boolean }[] }).languages) {
  if (l.active && l.nameField && !nameLangs.some((n) => n.id === l.nameField)) nameLangs.push({ id: l.nameField, title: l.nativeName })
}

/** Distance approximative en metres entre deux points (equirectangulaire, suffisant pour un avertissement). */
const NEAR_METERS = 50
const nearDelta = NEAR_METERS / 111320

const intlText = (name: string, title: string, group: string) =>
  defineField({ name, title, type: "internationalizedArrayString", group })

export const place = defineType({
  name: "place",
  title: "Lieu",
  type: "document",
  groups: [
    { name: "identite", title: "Identité", default: true },
    { name: "position", title: "Position" },
    { name: "contenu", title: "Contenu" },
    { name: "pratique", title: "Pratique" },
    { name: "medias", title: "Médias" },
    { name: "controle", title: "Contrôle" },
  ],
  fields: [
    defineField({ name: "id", title: "Identifiant (slug unique)", type: "string", group: "identite",
      validation: (Rule) => Rule.required().regex(/^[a-z0-9-]+$/, { name: "slug", invert: false }).error("minuscules, chiffres et tirets") }),
    defineField({ name: "category", title: "Catégorie", type: "string", group: "identite",
      options: { list: categories }, validation: (Rule) => Rule.required() }),
    defineField({ name: "name", title: "Nom", type: "internationalizedArrayString", group: "identite",
      validation: (Rule) => Rule.required().custom((arr) => {
        const entries = (arr as { _key: string; value?: string }[] | undefined) ?? []
        return entries.some((e) => e._key === "latin" && e.value?.trim()) ? true : "Le nom latin est obligatoire"
      }) }),
    defineField({ name: "zone", title: "Zone", type: "string", group: "position",
      options: { list: zoneOptions }, initialValue: "agadir", validation: (Rule) => Rule.required() }),
    defineField({
      name: "location", title: "Position (geopoint)", type: "geopoint", group: "position",
      validation: (Rule) => Rule.custom(async (geo, context) => {
        if (!geo) return "La position est obligatoire (import sans position : a placer ici)"
        const g = geo as { lat?: number; lng?: number }
        const doc = context.document as { zone?: string; _id?: string } | undefined
        const bbox = zoneBbox[(doc?.zone ?? "agadir") as string]
        if (bbox && (g.lat! < bbox.minLat || g.lat! > bbox.maxLat || g.lng! < bbox.minLng || g.lng! > bbox.maxLng)) {
          return `Point hors zone ${doc?.zone ?? "agadir"} (rectangle de config/zones.json)`
        }
        // Avertissement doublon : autre lieu a quelques metres (NEAR_METERS).
        try {
          const client = context.getClient({ apiVersion: "2025-02-19" })
          const id = (doc?._id ?? "").replace(/^drafts\./, "")
          const n = await client.fetch(
            `count(*[_type == "place" && _id != $id && defined(location) && abs(location.lat - $lat) < $d && abs(location.lng - $lng) < $d])`,
            { id, lat: g.lat, lng: g.lng, d: nearDelta },
          )
          if (typeof n === "number" && n > 0) return { message: `Autre lieu a moins de ${NEAR_METERS} m : doublon possible`, level: "warning" } as never
        } catch { /* la verification de proximite ne bloque jamais la saisie */ }
        return true
      }),
    }),
    defineField({ name: "locationSource", title: "Source de la position", type: "string", group: "position",
      options: { list: [{ value: "lien", title: "Lien (confiance haute)" }, { value: "adresse", title: "Adresse géocodée (position estimée)" }, { value: "OSM", title: "OpenStreetMap" }, { value: "manuel", title: "Saisie manuelle" }] },
      description: "adresse = position estimée jusqu'à vérification" }),
    intlText("address", "Adresse", "pratique"),
    defineField({ name: "phone", title: "Téléphone", type: "string", group: "pratique" }),
    defineField({ name: "email", title: "E-mail (stocké, non affiché)", type: "string", group: "pratique",
      description: "En attente de la décision d'Ali (PRD C10/C11) : jamais transmis au front" }),
    defineField({ name: "website", title: "Site web", type: "url", group: "pratique" }),
    defineField({ name: "status", title: "Statut", type: "object", group: "pratique", fields: [
      { name: "kind", title: "Accès", type: "string", options: { list: [{ value: "open", title: "Accès libre" }, { value: "closed", title: "Fermé" }, { value: "unknown", title: "Inconnu" }] } },
      { name: "note", title: "Note", type: "internationalizedArrayString" },
    ] }),
    intlText("hours", "Horaires", "pratique"),
    intlText("price", "Prix (texte)", "pratique"),
    intlText("accessibility", "Accessibilité", "pratique"),
    intlText("howToGet", "Comment y aller", "pratique"),
    intlText("area", "Secteur (ligne secondaire)", "contenu"),
    // Hotels
    defineField({ name: "stars", title: "Étoiles", type: "number", group: "pratique",
      hidden: ({ document }) => (document as { category?: string })?.category !== hotelCategoryId }),
    defineField({ name: "priceFrom", title: "À partir de", type: "object", group: "pratique",
      hidden: ({ document }) => (document as { category?: string })?.category !== hotelCategoryId,
      fields: [
        { name: "amount", title: "Montant", type: "number" },
        { name: "currency", title: "Devise", type: "string", options: { list: ["EUR", "MAD"] } },
        { name: "indicative", title: "Indicatif", type: "boolean", initialValue: true },
      ] }),
    defineField({ name: "services", title: "Services (identifiants)", type: "array", group: "pratique", of: [{ type: "string" }],
      options: { list: (servicesRaw as { services: { id: string; messageKey: string }[] }).services.map((sv) => ({ value: sv.id, title: sv.id })) },
      hidden: ({ document }) => (document as { category?: string })?.category !== hotelCategoryId }),
    intlText("description", "Description (une ou deux phrases)", "pratique"),
    intlText("capacity", "Capacité (ex. chambres)", "pratique"),
    // Restaurants
    intlText("cuisine", "Type de cuisine", "pratique"),
    // Médias
    defineField({ name: "photos", title: "Photos", type: "array", group: "medias", of: [{
      name: "photo", type: "object", fields: [
        { name: "url", title: "URL", type: "url", validation: (rule: Rule) => rule.required() },
        { name: "credit", title: "Crédit (obligatoire)", type: "string", validation: (rule: Rule) => rule.required() },
      ],
    }] }),
    defineField({ name: "model3d", title: "Modèle 3D", type: "object", group: "medias", fields: [
      { name: "url", title: "URL", type: "url", validation: (rule: Rule) => rule.required() },
      { name: "credit", title: "Crédit", type: "string" },
    ] }),
    // Contrôle
    defineField({ name: "verifiedAt", title: "Vérifié le (date ISO)", type: "date", group: "controle",
      validation: (Rule) => Rule.custom((v) => {
        if (!v) return { message: "Date de vérification manquante", level: "warning" } as never
        const age = Date.now() - new Date(v as string).getTime()
        return age > 365 * 24 * 3600 * 1000 ? ({ message: "Vérification de plus d'un an", level: "warning" } as never) : true
      }) }),
    defineField({ name: "example", title: "Donnée d'exemple", type: "boolean", group: "controle", initialValue: true }),
    defineField({ name: "demo", title: "Lieu de démonstration (donnée réelle de test, facile à retirer : filtrer _id place-x-demo-*)", type: "boolean", group: "controle", initialValue: false }),
    defineField({ name: "mockData", title: "Jeu « mock data » (donnée de démonstration : photos libres de droits, à remplacer par les vraies données ; _id place-x-mock-*)", type: "boolean", group: "controle", initialValue: false }),
    defineField({ name: "source", title: "Source", type: "string", group: "controle" }),
    defineField({ name: "sourceUrl", title: "URL source", type: "url", group: "controle" }),
    defineField({ name: "licence", title: "Licence", type: "string", group: "controle" }),
    defineField({ name: "extractionDate", title: "Date d'extraction", type: "date", group: "controle" }),
  ],
  preview: {
    select: { name: "name", category: "category", zone: "zone" },
    prepare({ name, category, zone }: { name?: { _key: string; value?: string }[]; category?: string; zone?: string }) {
      const latin = name?.find((n) => n._key === "latin")?.value ?? "(sans nom latin)"
      return { title: latin, subtitle: `${category ?? "?"} · ${zone ?? "?"}` }
    },
  },
  orderings: [
    { title: "Catégorie puis nom", name: "categoryName", by: [{ field: "category", direction: "asc" }] },
  ],
})
