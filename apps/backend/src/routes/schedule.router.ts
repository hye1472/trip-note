import { Router } from 'express';
import { ScheduleController } from '../controllers/schedule.controller';

const router = Router();
const scheduleController = new ScheduleController();

router.get(['/api/schedules', '/api/schedules/:scheduleId'], (req, res) =>
  scheduleController.getSchedules(req, res),
);

router.post('/api/schedules', (req, res) => scheduleController.createSchedule(req, res));

router.patch('/api/schedules/:scheduleId', (req, res) =>
  scheduleController.updateSchedule(req, res),
);

router.delete('/api/schedules/:scheduleId', (req, res) =>
  scheduleController.deleteSchedule(req, res),
);

// 계획 초대
// router.post('/api/schedules/invite', (req, res) => scheduleController.invite(req, res));

export default router;
