import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Country } from './countries.entity';
import { City } from './cities.entity';

@Entity({ name: "food_places" })
export class FoodPlace {
  @PrimaryGeneratedColumn("increment", {type: "bigint"})
  id!: string;

  @Index({ unique: true })
  @Column({ type: "text", name: "place_id", comment: "Google Places 응답의 id" })
  placeId!: string;

  @Index()
  @Column({ type: "int", name: "country_id", comment: "국가 FK" })
  countryId!: number;

  @Index()
  @Column({ type: "int", name: "city_id", comment: "도시 FK" })
  cityId!: number;

  /** 장소 이름: displayName.text */
  @Column({ type: "text", name: "place_name", nullable: true, comment: "장소 이름" })
  placeName?: string;

  /** 대표 카테고리: primaryTypeDisplayName.text */
  @Column({ type: "text", name: "primary_category", nullable: true, comment: "대표 카테고리" })
  primaryCategory?: string;

  /** 평균 평점: rating (주의: numeric→TS string 매핑) */
  @Column({ type: "numeric", precision: 2, scale: 1, nullable: true, comment: "평균 평점" })
  rating?: string;

  /** 전체 주소: formattedAddress */
  @Column({ type: "text", name: "address_full", nullable: true, comment: "전체 주소" })
  addressFull?: string;

  /** 국제 전화번호: internationalPhoneNumber */
  @Column({
    type: "text",
    name: "international_phone",
    nullable: true,
    comment: "국제 전화번호",
  })
  internationalPhoneNumber?: string;

  /** 지도 링크: googleMapsUri */
  @Column({ type: "text", name: "google_maps_url", nullable: true, comment: "구글 지도 링크" })
  googleMapsUrl?: string;

  /** 요약 영업시간: currentOpeningHours.weekdayDescriptions[] join */
  @Column({ type: "text", name: "hours_summary", nullable: true, comment: "요약 영업시간" })
  hoursSummary?: string;

  /** 대표/추가 사진 URL들: photos[].googleMapsUri */
  @Column({
    type: "text",
    array: true,
    name: "photo_thumbs",
    nullable: true,
    comment: "사진 URL 배열",
  })
  photoThumbs?: string[];

  /** 위도: location.latitude */
  @Column({ type: "double precision", nullable: true, comment: "위도" })
  latitude?: number;

  /** 경도: location.longitude */
  @Column({ type: "double precision", nullable: true, comment: "경도" })
  longitude?: number;

  /** 화장실 유무: restroom */
  @Column({ type: "boolean", nullable: true, comment: "화장실 유무" })
  restroom?: boolean;

  /** 예약 가능: reservable */
  @Column({ type: "boolean", nullable: true, comment: "예약 가능 여부" })
  reservable?: boolean;

  /** 축약 주소: shortFormattedAddress 또는 postalAddress.addressLines */
  @Column({ type: "text", name: "address_short", nullable: true, comment: "축약 주소" })
  addressShort?: string;

  /** 웹/인스타 링크: websiteUri */
  @Column({ type: "text", nullable: true, comment: "웹사이트 URL" })
  website?: string;

  /** 가격대(₩~₩₩₩): priceLevel */
  @Column({ type: "text", name: "price_level", nullable: true, comment: "가격대 등급" })
  priceLevel?: string;

  /** 절대 가격 범위(파생 문자열): KRW 20000–30000 */
  @Column({ type: "text", name: "price_range", nullable: true, comment: "가격 범위" })
  priceRange?: string;

  /** 모든 카테고리: types[] */
  @Column({ type: "text", array: true, name: "all_types", nullable: true, comment: "모든 타입" })
  allTypes?: string[];

  /** 포장 가능: takeout */
  @Column({ type: "boolean", nullable: true, comment: "포장 가능" })
  takeout?: boolean;

  /** 배달 가능: delivery */
  @Column({ type: "boolean", nullable: true, comment: "배달 가능" })
  delivery?: boolean;

  /** 매장 식사: dineIn */
  @Column({ type: "boolean", name: "dine_in", nullable: true, comment: "매장 식사" })
  dineIn?: boolean;

  /** 단체 적합: goodForGroups */
  @Column({ type: "boolean", name: "good_for_groups", nullable: true, comment: "단체 적합" })
  goodForGroups?: boolean;

  /** 리뷰 수: userRatingCount */
  @Column({ type: "int", name: "review_count", nullable: true, comment: "리뷰 수" })
  reviewCount?: number;

  // ========= 메타 =========

  /** 원본 응답 보존(JSON). 스키마 변경 대비 */
  @Column({ type: "jsonb", name: "raw_json", nullable: true, comment: "원본 Google Places 응답" })
  rawJson?: Record<string, any>;

  @CreateDateColumn({ type: "timestamptz", name: "created_at", comment: "생성 시각" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz", name: "updated_at", comment: "갱신 시각" })
  updatedAt!: Date;

  // 관계 설정
  @ManyToOne(() => Country, (country) => country.foodPlaces)
  @JoinColumn({ name: 'country_id' })
  country!: Country;

  @ManyToOne(() => City, (city) => city.foodPlaces)
  @JoinColumn({ name: 'city_id' })
  city!: City;
}
