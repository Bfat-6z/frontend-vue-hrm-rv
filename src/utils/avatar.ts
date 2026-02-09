/**
 * @file avatar.ts
 * @description Avatar utility functions
 */

/**
 * Generate avatar URL from UI Avatars API
 * @param name - User's full name
 * @param background - Background color (hex without #)
 * @param color - Text color (hex without #)
 * @returns Avatar image URL
 */
export function generateAvatarUrl(
  name: string,
  background: string = '4f46e5',
  color: string = 'fff'
): string {
  const encodedName = encodeURIComponent(name);
  return `https://ui-avatars.com/api/?name=${encodedName}&background=${background}&color=${color}`;
}

/**
 * Get user initials from full name
 * @param name - User's full name
 * @param maxLength - Maximum number of initials (default: 2)
 * @returns User initials in uppercase
 */
export function getUserInitials(name: string, maxLength: number = 2): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, maxLength);
}
