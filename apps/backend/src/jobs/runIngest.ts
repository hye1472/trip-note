import "dotenv/config";
import { AppDataSource } from "../data-source";
import { ingestByTypesForCenter } from "./googlePlacesIngest";
import { CITY_TARGETS } from "./cityCenters";

(async () => {
  await AppDataSource.initialize();

  for (const t of CITY_TARGETS) {
    const r = await ingestByTypesForCenter(AppDataSource, {
      center: t.center,
      radius: t.radius,
      countryId: t.countryId,
      cityId: t.cityId,
      maxResultCount: 20,
      // types: ["korean_restaurant","pub"], // 부분 수집 시
    });
    console.log(`[cityId:${t.cityId}] 완료 - inserted/updated:`, r);
  }

  await AppDataSource.destroy();
})();
