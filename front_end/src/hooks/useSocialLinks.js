import { useQuery } from '@tanstack/react-query';
import { API_URL } from '../utils/constants';

const DEFAULT_SOCIALS = {
  instagram: 'https://instagram.com/dreamproduction',
  youtube: 'https://youtube.com/@dreamproduction',
  telegram: 'https://t.me/dreamproduction',
  tiktok: 'https://tiktok.com/@dreamproduction',
  facebook: 'https://facebook.com/dreamproduction',
  linkedin: 'https://linkedin.com',
};

export function useSocialLinks() {
  const { data } = useQuery({
    queryKey: ['site-settings', 'socials'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/settings/socials`);
      if (!res.ok) throw new Error('Failed to load social links');
      const json = await res.json();
      return json?.data || DEFAULT_SOCIALS;
    },
    staleTime: 5 * 60 * 1000,
  });

  return data || DEFAULT_SOCIALS;
}
