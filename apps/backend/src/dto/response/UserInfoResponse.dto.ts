import { User } from "../../entities";

export class UserInfoData {
  id: number;
  email: string;
  nickname: string;
  profileImage: string | null;
  role: string;
  birthDate: string | null;
  gender: string | null;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email ?? '';
    this.nickname = user.nickname ?? '';
    this.profileImage = user.profileImage ?? null;
    this.role = this.convertRole(user.role);
    this.birthDate = user.birthDate ? this.formatDate(user.birthDate) : null;
    this.gender = this.convertGender(user.gender);
  }

  private convertRole(role?: number): string {
    if (role === 1) return 'ADMIN';
    return 'USER';
  }

  private convertGender(gender?: number): string | null {
    if (gender === 0) return 'M';
    if (gender === 1) return 'F';
    return null;
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
