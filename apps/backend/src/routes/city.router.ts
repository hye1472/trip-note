import { Router } from 'express';
import { CityController } from '../controllers/city.controller';

const router = Router();
const cityController = new CityController();

// [START city route]
router.get(
  ['/api/countries/:countryId/cities', '/api/countries/:countryId/cities/:cityId'],
  (req, res) => cityController.getCities(req, res),
);

router.post('/api/admin/countries/:countryId/cities', (req, res) =>
  cityController.createCity(req, res),
);

router.patch('/api/admin/countries/:countryId/cities/:cityId', (req, res) =>
  cityController.updateCity(req, res),
);

router.delete('/api/admin/countries/:countryId/cities/:cityId', (req, res) =>
  cityController.deleteCity(req, res),
);

// [END city route]

export default router;
