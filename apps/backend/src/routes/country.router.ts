import { Router } from 'express';
import { CountryController } from '../controllers/country.controller';

const router = Router();
const countryController = new CountryController();

// [START country route]
router.get(['/api/countries', '/api/countries/:countryId'], (req, res) =>
  countryController.getCountries(req, res),
);

router.post('/api/admin/countries', (req, res) => countryController.createCountry(req, res));

router.patch('/api/admin/countries/:countryId', (req, res) =>
  countryController.updateCountry(req, res),
);

router.delete('/api/admin/countries/:countryId', (req, res) =>
  countryController.deleteCountry(req, res),
);
// [END country route]

export default router;
