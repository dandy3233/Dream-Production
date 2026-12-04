export const DEFAULT_FEMALE_AVATAR = '/uploads/defaults/avatar-female.png';
export const DEFAULT_MALE_AVATAR = '/uploads/defaults/avatar-male.png';

/**
 * Returns a default avatar path based on gender ('female' -> female avatar, otherwise male avatar).
 */
export function getDefaultAvatar(gender) {
  return String(gender || '').trim().toLowerCase() === 'female'
    ? DEFAULT_FEMALE_AVATAR
    : DEFAULT_MALE_AVATAR;
}
