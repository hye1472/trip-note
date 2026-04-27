import { Request, Response } from 'express';
import { CountryService } from '../services/country.service';
import { Like } from 'typeorm';
import { AppDataSource } from '../data-source';
import { Country } from '../entities/countries.entity';
import { AuthRequest } from '../middlewares/auth.middleware';
import { USER_ROLE } from '../constants/users.constant';

export class CountryController {
  private countryService = new CountryService();
  private countryRepo = AppDataSource.getRepository(Country);

  async getCountries(req: Request, res: Response) {
    const { countryId } = req.params;
    const { name } = req.query;

    const result = await this.countryRepo.find({
      where: {
        id: countryId ? +countryId : undefined,
        name: name ? Like(`%${name}%`) : undefined,
      },
      relations: ['cities'],
    });

    return res.success(result);
  }

  async createCountry(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { name } = req.body;
    if (!name) return res.error(400);

    const result = await this.countryRepo.save({
      name,
    });

    return res.success(result);
  }

  async updateCountry(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { countryId } = req.params;
    if (!countryId) return res.error(400);

    const { name } = req.body;
    if (!name) return res.error(400);

    const country = await this.countryRepo.findOne({
      where: { id: +countryId },
    });
    if (!country || country.deletedAt) return res.error(404);

    country.name = name;
    const result = await this.countryRepo.save(country);

    return res.success(result);
  }

  async deleteCountry(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) return res.error(403);

    const { countryId } = req.params;
    if (!countryId) return res.error(400);

    const country = await this.countryRepo.findOne({
      where: { id: +countryId },
    });
    if (!country || country.deletedAt) return res.error(404);

    country.deletedAt = new Date();
    const result = await this.countryRepo.save(country);

    return res.success(result);
  }
}
