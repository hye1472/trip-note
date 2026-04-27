import { AppDataSource } from '../data-source';
import { Schedule } from '../entities/schedules.entity';
import { Country } from '../entities/countries.entity';
import { In } from 'typeorm';
import { keyBy, omit } from 'lodash';
import { ScheduleItem } from '../types/schedule.type';
import { MEMBER_INFO } from '../constants/schedule.constatnt';
import { User } from '../entities';

export class ScheduleService {
  private countryRepo = AppDataSource.getRepository(Country);
  private scheduleRepo = AppDataSource.getRepository(Schedule);
  private userRepo = AppDataSource.getRepository(User);

  async list(params: {
    scheduleId?: number;
    ownUserId?: number;
    size?: number;
    lastScheduleId?: number;
  }): Promise<{ scheduleList: ScheduleItem[]; total: number }> {
    const { scheduleId, ownUserId, size = 20, lastScheduleId } = params;

    const [scheduleList, total] = await this.scheduleRepo.findAndCount({
      where: {
        id: scheduleId ? +scheduleId : undefined,
        userId: ownUserId ? +ownUserId : undefined,
      },
      take: size,
      skip: lastScheduleId ? 1 : 0,
      order: { id: 'DESC' },
    });

    const countryList = await this.countryRepo.find({
      where: {
        id: In(scheduleList.map((s) => s.countryId)),
      },
    });
    const countryMap = keyBy(countryList, 'id');

    // userId + memberUserId
    const userIds = scheduleList
      .map((s) => {
        const memberIds = s.memberInfos ? s.memberInfos.map((m: any) => m.userId) : [];
        return [s.userId, ...memberIds];
      })
      .flat();
    const userList = await this.userRepo.find({
      where: {
        id: In(userIds),
      },
      select: ['id', 'email', 'nickname'],
    });
    const userMap = keyBy(userList, 'id');

    const formattedScheduleList = scheduleList.map((schedule) => {
      const country = countryMap[schedule.countryId];
      return {
        ...schedule,
        country,
        memberInfos: schedule.memberInfos?.length
          ? schedule.memberInfos.map((m: MEMBER_INFO) => {
              const profile = userMap[m.userId];
              return {
                userId: profile?.id,
                ...omit(userMap[m.userId], 'id'),
              };
            })
          : [],
      };
    });
    return { scheduleList: formattedScheduleList, total };
  }

  async create(params: {
    userId: number;
    countryId: number;
    title?: string;
    content?: string;
    startDate: number;
    endDate: number;
    memberIds: number[];
  }): Promise<ScheduleItem> {
    const { userId, countryId, title, content, startDate, endDate, memberIds } = params;

    const createdSchedule = await this.scheduleRepo.save({
      userId,
      countryId,
      title,
      content,
      startDate: new Date(startDate * 1000),
      endDate: new Date(endDate * 1000),
      memberInfos: memberIds.map((id) => ({ userId: id })),
    });

    const { scheduleList } = await this.list({ scheduleId: createdSchedule.id });

    return scheduleList[0];
  }

  async update(params: {
    scheduleId: number;
    userId: number;
    title?: string;
    content?: string;
    startDate: number;
    endDate: number;
    memberIds: number[];
  }): Promise<ScheduleItem> {
    const { scheduleId, userId, title, content, startDate, endDate, memberIds } = params;

    await this.scheduleRepo.update(
      { id: scheduleId, userId },
      {
        title,
        content,
        startDate: startDate ? new Date(startDate * 1000) : undefined,
        endDate: endDate ? new Date(endDate * 1000) : undefined,
        memberInfos: memberIds ? memberIds.map((id) => ({ userId: id })) : undefined,
      },
    );

    const { scheduleList } = await this.list({ scheduleId });

    return scheduleList[0];
  }

  async delete(params: { scheduleId: number; userId: number }) {
    const { scheduleId, userId } = params;

    await this.scheduleRepo.update({ id: scheduleId, userId }, { deletedAt: new Date() });
    return await this.list({ scheduleId });
  }
}
