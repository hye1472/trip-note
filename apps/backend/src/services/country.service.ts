import { AppDataSource } from '../data-source';
import { City } from '../entities/cities.entity';
import { Country } from '../entities/countries.entity';

export class CountryService {
  private countryRepo = AppDataSource.getRepository(Country);
  private cityRepo = AppDataSource.getRepository(City);
}
