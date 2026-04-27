import { Request, Response } from 'express';
import { CityService } from '../services/city.service';
import { AppDataSource } from '../data-source';
import { City } from '../entities/cities.entity';
import { Country } from '../entities/countries.entity';
import { Like } from 'typeorm';
import { AuthRequest } from '../middlewares/auth.middleware';
import { USER_ROLE } from '../constants/users.constant';

export class CityController {
  private cityService = new CityService();
  private countryRepo = AppDataSource.getRepository(Country);
  private cityRepo = AppDataSource.getRepository(City);

  async getCities(req: Request, res: Response) {
    const { countryId, cityId } = req.params;
    if (!countryId) return res.error(400);
    const { name } = req.query;

    const country = await this.countryRepo.findOne({
      where: { id: +countryId },
    });
    if (!country || country.deletedAt) return res.error(404);

    const result = await this.cityRepo.find({
      where: {
        id: cityId ? +cityId : undefined,
        countryId: +countryId,
        name: name ? Like(`%${name}%`) : undefined,
      },
    });

    return res.success(result);
  }

  async createCity(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { countryId } = req.params;
    const { name } = req.body;
    if (!countryId || !name) return res.error(400);

    const country = await this.countryRepo.findOne({
      where: { id: +countryId },
    });
    if (!country || country.deletedAt) return res.error(404);

    const result = await this.cityRepo.save({
      countryId: +countryId,
      name,
    });

    return res.success(result);
  }

  async updateCity(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { countryId, cityId } = req.params;
    if (!countryId || !cityId) return res.error(400);

    const { name } = req.body;
    if (!name) return res.error(400);

    const city = await this.cityRepo.findOne({
      where: { id: +cityId, countryId: +countryId },
    });
    if (!city || city.deletedAt) return res.error(404);

    city.name = name;
    const result = await this.cityRepo.save(city);
    return res.success(result);
  }

  async deleteCity(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { countryId, cityId } = req.params;
    if (!countryId || !cityId) return res.error(400);

    const city = await this.cityRepo.findOne({
      where: { id: +cityId, countryId: +countryId },
    });
    if (!city || city.deletedAt) return res.error(404);

    city.deletedAt = new Date();
    const result = await this.cityRepo.save(city);
    return res.success(result);
  }
}
