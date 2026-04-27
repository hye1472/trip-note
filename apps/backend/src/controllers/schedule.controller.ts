import { Request, Response } from 'express';

import { AppDataSource } from '../data-source';
import { Schedule } from '../entities/schedules.entity';
import { Country } from '../entities/countries.entity';
import { In, IsNull } from 'typeorm';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ScheduleService } from '../services/schedule.service';
import { User } from '../entities';

export class ScheduleController {
  private scheduleService = new ScheduleService();
  private scheduleRepo = AppDataSource.getRepository(Schedule);
  private countryRepo = AppDataSource.getRepository(Country);
  private userRepo = AppDataSource.getRepository(User);

  async getSchedules(req: AuthRequest, res: Response) {
    const { scheduleId } = req.params;
    const { mine, size, lastScheduleId } = req.query;
    const { user } = req;
    if (mine === 'true' && !user) return res.error(400);
    const ownUserId = mine === 'true' && user ? user.id : undefined;

    try {
      const { scheduleList, total } = await this.scheduleService.list({
        scheduleId: +scheduleId,
        ownUserId,
        size: size ? +size : undefined,
        lastScheduleId: lastScheduleId ? +lastScheduleId : undefined,
      });

      return res.success({ scheduleList, total });
    } catch (e: any) {
      return res.error(e);
    }
  }

  async createSchedule(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) return res.error(403);
    const { title, content, startDate, endDate, countryId, memberIds } = req.body;
    if (
      !countryId ||
      !startDate ||
      typeof startDate !== 'number' ||
      !endDate ||
      typeof endDate !== 'number' ||
      !Array.isArray(memberIds) ||
      startDate > endDate
    )
      return res.error(400);

    // 국가 존재 여부 확인
    const country = await this.countryRepo.findOne({
      where: { id: +countryId },
    });
    if (!country || country.deletedAt) return res.error(404);

    // 유저 존재 여부 확인
    const memberInfos = await this.userRepo.find({
      where: {
        id: In(memberIds),
        deletedAt: IsNull(),
      },
      select: ['id'],
    });

    if (memberInfos.length !== memberIds.length) {
      return res.error(400, '초대하려는 멤버 중 존재하지 않는 유저가 있습니다.');
    }

    try {
      return res.success(
        await this.scheduleService.create({
          userId: user.id,
          countryId: +countryId,
          title,
          content,
          startDate,
          endDate,
          memberIds,
        }),
      );
    } catch (e: any) {
      return res.error(e);
    }
  }

  async updateSchedule(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) return res.error(403);

    const { scheduleId } = req.params;
    if (!scheduleId) return res.error(400);

    const { title, content, startDate, endDate, memberIds } = req.body;
    if (
      (startDate && typeof startDate !== 'number') ||
      (endDate && typeof endDate !== 'number') ||
      (memberIds && !Array.isArray(memberIds)) ||
      (startDate && endDate && startDate > endDate)
    )
      return res.error(400);

    // member도 여행 계획(제목, 내용, 시작일, 종료일)을 수정할 수 있을지..?
    // role 고려가 필요할지?
    const schedule = await this.scheduleRepo.findOne({
      where: { id: +scheduleId, userId: user.id },
    });
    if (!schedule || schedule.deletedAt) return res.error(404);

    try {
      return res.success(
        await this.scheduleService.update({
          scheduleId: +scheduleId,
          userId: user.id,
          title,
          content,
          startDate,
          endDate,
          memberIds,
        }),
      );
    } catch (e: any) {
      return res.error(e);
    }
  }

  async deleteSchedule(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) return res.error(403);

    const { scheduleId } = req.params;
    if (!scheduleId) return res.error(400);

    const schedule = await this.scheduleRepo.findOne({
      where: { id: +scheduleId, userId: user.id },
    });
    if (!schedule || schedule.deletedAt) return res.error(404);

    schedule.deletedAt = new Date();
    try {
      await this.scheduleService.delete({
        scheduleId: +scheduleId,
        userId: user.id,
      });

      return res.success(null);
    } catch (e: any) {
      return res.error(e);
    }
  }
}
