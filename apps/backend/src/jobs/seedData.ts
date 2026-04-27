import "dotenv/config";
import { AppDataSource } from "../data-source";
import { Country,City } from "../entities/index";
import { COUNTRIES } from "../constants";

(async () => {
  await AppDataSource.initialize();

  const countryRepo = AppDataSource.getRepository(Country);
  const cityRepo = AppDataSource.getRepository(City);

  const countries = [
    { id: COUNTRIES.KOREA, name: "대한민국" },
    { id: COUNTRIES.JAPAN, name: "일본" },
  ];

  for (const c of countries) {
    // upsert: 있으면 업데이트, 없으면 삽입
    await countryRepo.save(c);
  }

  // 도시 데이터
  const cities = [
    { id: 1, countryId: COUNTRIES.KOREA, name: "서울" },
    { id: 2, countryId: COUNTRIES.KOREA, name: "부산" },
    { id: 3, countryId: COUNTRIES.KOREA, name: "제주" },
    { id: 4, countryId: COUNTRIES.KOREA, name: "강릉" },
    { id: 10, countryId: COUNTRIES.JAPAN, name: "도쿄" },
    { id: 11, countryId: COUNTRIES.JAPAN, name: "오사카" },
    { id: 12, countryId: COUNTRIES.JAPAN, name: "후쿠오카" },
  ];

  for (const c of cities) {
    await cityRepo.save(c);
  }

  console.log("초기 데이터 시드 완료");
  console.log(`- 국가: ${countries.length}개`);
  console.log(`- 도시: ${cities.length}개`);

  await AppDataSource.destroy();
})();
