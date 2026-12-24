import {
  mapApiProfileToUser,
  splitFullNameForProfile,
  updateUserProfile,
} from '@/features/profile/services/profileService';
import { updateProfile } from '@/features/profile/services/profileApi';

jest.mock('@/features/profile/services/profileApi', () => ({
  fetchProfile: jest.fn(),
  updateProfile: jest.fn(),
}));

const updateProfileMock = updateProfile as jest.MockedFunction<
  typeof updateProfile
>;

describe('splitFullNameForProfile', () => {
  it('splits first + remaining last', () => {
    expect(splitFullNameForProfile('Ada Lovelace Byron')).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace Byron',
    });
  });

  it('keeps empty lastName for single token so PATCH can clear server lastName', () => {
    expect(splitFullNameForProfile('Ada')).toEqual({
      firstName: 'Ada',
      lastName: '',
    });
  });
});

describe('mapApiProfileToUser', () => {
  it('formats @db.Date ISO to YYYY-MM-DD', () => {
    const user = mapApiProfileToUser({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '+919999999999',
      dateOfBirth: '1990-05-15T00:00:00.000Z',
    });
    expect(user.dateOfBirth).toBe('1990-05-15');
    expect(user.fullName).toBe('Ada Lovelace');
  });
});

describe('updateUserProfile payload', () => {
  beforeEach(() => {
    updateProfileMock.mockReset();
    updateProfileMock.mockResolvedValue({
      success: true,
      data: {
        firstName: 'Ada',
        lastName: '',
        email: 'ada@example.com',
        phone: '+919999999999',
        dateOfBirth: '1990-05-15',
      },
    });
  });

  it('always sends lastName string (clears stale surname)', async () => {
    await updateUserProfile({
      fullName: 'Ada',
      email: 'ada@example.com',
      dateOfBirth: '1990-05-15',
    });

    expect(updateProfileMock).toHaveBeenCalledWith({
      firstName: 'Ada',
      lastName: '',
      email: 'ada@example.com',
      dateOfBirth: '1990-05-15',
    });
  });

  it('rejects non YYYY-MM-DD dateOfBirth before network', async () => {
    const result = await updateUserProfile({
      fullName: 'Ada',
      email: 'ada@example.com',
      dateOfBirth: '15/05/1990',
    });
    expect(result.success).toBe(false);
    expect(updateProfileMock).not.toHaveBeenCalled();
  });
});
