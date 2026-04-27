import { COUNTRIES } from "../constants";

export type CityTarget = {
    countryId: number;
    cityId: number;
    center: { latitude: number; longitude: number };
    radius: number; // meters
  };

  export const CITY_TARGETS: CityTarget[] = [

    // 서울 (6개 구역)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.5665, longitude: 126.9780 }, radius: 3500 }, // 중구/종로 (시청, 광화문)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.4979, longitude: 127.0276 }, radius: 3500 }, // 강남 (강남역, 역삼)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.5172, longitude: 127.0473 }, radius: 3500 }, // 강남 동부 (삼성, 잠실)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.5509, longitude: 126.9223 }, radius: 3500 }, // 마포/서대문 (홍대, 신촌)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.6541, longitude: 127.0569 }, radius: 3500 }, // 노원/강북 (노원, 중랑)
    { countryId: COUNTRIES.KOREA, cityId: 1, center: { latitude: 37.5259, longitude: 126.8962 }, radius: 3500 }, // 영등포/구로 (여의도, 영등포)

    // 부산 (4개 구역)
    { countryId: COUNTRIES.KOREA, cityId: 2, center: { latitude: 35.1796, longitude: 129.0756 }, radius: 3500 }, // 중구/서면 (중앙동, 서면)
    { countryId: COUNTRIES.KOREA, cityId: 2, center: { latitude: 35.1585, longitude: 129.1603 }, radius: 3500 }, // 해운대 (해운대, 마린시티)
    { countryId: COUNTRIES.KOREA, cityId: 2, center: { latitude: 35.1028, longitude: 129.0320 }, radius: 3500 }, // 남구/수영구 (광안리, 경성대)
    { countryId: COUNTRIES.KOREA, cityId: 2, center: { latitude: 35.2279, longitude: 129.0867 }, radius: 3500 }, // 동래/금정구 (동래, 온천장)

    // 제주 (3개 구역)
    { countryId: COUNTRIES.KOREA, cityId: 3, center: { latitude: 33.4996, longitude: 126.5312 }, radius: 3500 }, // 제주시 중심
    { countryId: COUNTRIES.KOREA, cityId: 3, center: { latitude: 33.4890, longitude: 126.4983 }, radius: 3500 }, // 제주 공항/신제주
    { countryId: COUNTRIES.KOREA, cityId: 3, center: { latitude: 33.2541, longitude: 126.5601 }, radius: 3500 }, // 서귀포

    // 강릉 (2개 구역)
    { countryId: COUNTRIES.KOREA, cityId: 4, center: { latitude: 37.7519, longitude: 128.8761 }, radius: 3000 }, // 강릉 중심부
    { countryId: COUNTRIES.KOREA, cityId: 4, center: { latitude: 37.7565, longitude: 128.8962 }, radius: 3000 }, // 강릉 경포/안목

    // ===== 일본 =====

    // 도쿄 (6개 구역)
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.6812, longitude: 139.7671 }, radius: 4000 }, // 중심부 (도쿄역, 긴자)
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.6595, longitude: 139.7004 }, radius: 4000 }, // 신주쿠/시부야
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.7148, longitude: 139.7967 }, radius: 4000 }, // 우에노/아사쿠사
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.7295, longitude: 139.7190 }, radius: 4000 }, // 이케부쿠로
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.6284, longitude: 139.7366 }, radius: 4000 }, // 롯폰기/시나가와
    { countryId: COUNTRIES.JAPAN, cityId: 10, center: { latitude: 35.7100, longitude: 139.8107 }, radius: 4000 }, // 스카이트리/긴시초

    // 오사카 (4개 구역)
    { countryId: COUNTRIES.JAPAN, cityId: 11, center: { latitude: 34.6937, longitude: 135.5023 }, radius: 4000 }, // 우메다/오사카역
    { countryId: COUNTRIES.JAPAN, cityId: 11, center: { latitude: 34.6686, longitude: 135.5006 }, radius: 4000 }, // 난바/도톤보리
    { countryId: COUNTRIES.JAPAN, cityId: 11, center: { latitude: 34.6723, longitude: 135.4840 }, radius: 4000 }, // 신사이바시/아메리카무라
    { countryId: COUNTRIES.JAPAN, cityId: 11, center: { latitude: 34.6939, longitude: 135.4955 }, radius: 4000 }, // 텐마/덴진바시

    // 후쿠오카 (3개 구역)
    { countryId: COUNTRIES.JAPAN, cityId: 12, center: { latitude: 33.5904, longitude: 130.4017 }, radius: 3500 }, // 텐진/하카타
    { countryId: COUNTRIES.JAPAN, cityId: 12, center: { latitude: 33.5935, longitude: 130.3960 }, radius: 3500 }, // 텐진 서부/다이묘
    { countryId: COUNTRIES.JAPAN, cityId: 12, center: { latitude: 33.5838, longitude: 130.4206 }, radius: 3500 }, // 하카타역/캐널시티
  ];
  