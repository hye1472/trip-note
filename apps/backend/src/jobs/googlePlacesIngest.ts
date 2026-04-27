import { DataSource } from "typeorm";
import { FoodPlace } from "../entities/foodPlaces.entity";
import { FOOD_PLACE_TYPES, GOOGLE_PLACES_FIELD_MASK } from "../constants";

const API_KEY = process.env.GOOGLE_MAPS_API_KEY!;
if (!API_KEY) throw new Error("Set GOOGLE_MAPS_API_KEY");

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const U = <T>(v: T | null | undefined): T | undefined => v ?? undefined;
const UA = <T>(a: T[] | null | undefined): T[] | undefined => (a && a.length ? a : undefined);

async function fetchNearby(body: any, retry = 0): Promise<any> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": API_KEY,
      "X-Goog-FieldMask": GOOGLE_PLACES_FIELD_MASK,
    },
    body: JSON.stringify(body),
  });
  if (res.ok) return res.json();
  if ((res.status === 429 || res.status >= 500) && retry < 4) {
    await sleep(500 * 2 ** retry);
    return fetchNearby(body, retry + 1);
  }
  throw new Error(`Google Places ${res.status}: ${await res.text()}`);
}

function toPriceRange(r?: any): string | undefined {
  const s = r?.startPrice, e = r?.endPrice;
  return s?.currencyCode && s?.units && e?.units ? `${s.currencyCode} ${s.units}–${e.units}` : undefined;
}

function mapToFoodPlace(p: any, countryId: number, cityId: number): Partial<FoodPlace> {
  const photoThumbs = (p.photos ?? []).slice(0, 5).map((x: any) => x.googleMapsUri);
  return {
    placeId: p.id,
    countryId,
    cityId,
    placeName: U(p.displayName?.text),
    primaryCategory: U(p.primaryTypeDisplayName?.text),
    rating: U(p.rating) as any,
    reviewCount: U(p.userRatingCount),
    addressFull: U(p.formattedAddress),
    internationalPhoneNumber: U(p.internationalPhoneNumber),
    googleMapsUrl: U(p.googleMapsUri),
    hoursSummary: Array.isArray(p.currentOpeningHours?.weekdayDescriptions)
      ? p.currentOpeningHours.weekdayDescriptions.join(" | ")
      : undefined,
    photoThumbs: UA(photoThumbs) as any,
    latitude: U(p.location?.latitude),
    longitude: U(p.location?.longitude),
    restroom: U(p.restroom),
    reservable: U(p.reservable),
    addressShort: U(p.shortFormattedAddress),
    website: U(p.websiteUri),
    priceLevel: U(p.priceLevel),
    priceRange: toPriceRange(p.priceRange),
    allTypes: UA(p.types) as any,
    takeout: U(p.takeout),
    delivery: U(p.delivery),
    dineIn: U(p.dineIn),
    goodForGroups: U(p.goodForGroups),
    rawJson: p,
  };
}

export type CenterJob = {
  center: { latitude: number; longitude: number };
  radius: number;
  countryId: number;
  cityId: number;
  maxResultCount?: number;
  types?: readonly string[];
};

export async function ingestByTypesForCenter(ds: DataSource, job: CenterJob) {
  const repo = ds.getRepository(FoodPlace);
  const types = job.types ?? FOOD_PLACE_TYPES;
  let total = 0;

  for (const t of types) {
    let pageToken: string | undefined;
    let pageCount = 0;
    let typeTotal = 0;

    do {
      pageCount++;
      const body: any = {
        includedTypes: [t],
        maxResultCount: job.maxResultCount ?? 20,
        locationRestriction: { circle: { center: job.center, radius: job.radius } },
      };
      if (pageToken) body.pageToken = pageToken;

      const json = await fetchNearby(body);
      const list: any[] = json.places ?? [];

      console.log(`  [${t}] Page ${pageCount}: ${list.length}개 수신 ${json.nextPageToken ? '(다음 페이지 있음)' : '(마지막 페이지)'}`);

      if (list.length === 0 && !json.nextPageToken) {
        console.log(`  [${t}] 결과 없음, 다음 타입으로 이동`);
        break;
      }

      for (const p of list) {
        const row = mapToFoodPlace(p, job.countryId, job.cityId);
        await repo
          .createQueryBuilder()
          .insert()
          .into(FoodPlace)
          .values(row)
          .orUpdate(
            [
              "country_id","city_id",
              "place_name","primary_category","rating","review_count",
              "address_full","international_phone","google_maps_url","hours_summary",
              "latitude","longitude","restroom","reservable",
              "address_short","website","price_level","price_range",
              "all_types","takeout","delivery","dine_in","good_for_groups",
              "photo_thumbs","raw_json","updated_at",
            ],
            ["place_id"],
            { skipUpdateIfNoValuesChanged: true }
          )
          .execute();
        total++;
        typeTotal++;
      }

      pageToken = json.nextPageToken;
      if (pageToken) {
        console.log(`  [${t}] 1.2초 대기 후 다음 페이지 요청...`);
        await sleep(1200);
      }
    } while (pageToken);

    console.log(`  [${t}] 완료 - 총 ${typeTotal}개 처리 (${pageCount}페이지)\n`);
    await sleep(200);
  }

  return { total, types: types.length };
}
