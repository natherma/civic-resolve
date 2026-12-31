import {
  AlertTriangle,
  Construction,
  Droplets,
  MapPin,
  Trash2,
  Trees,
  Waves,
  Zap,
} from 'lucide-react';
import type { CategoryId } from '../../types/civic';
import { getCategory } from '../../utils/format';

export function CategoryIcon({
  categoryId,
  size = 'md',
}: {
  categoryId: CategoryId;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cat = getCategory(categoryId);
  const box =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-10 w-10 rounded-xl';
  const iconCls = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-5 w-5';

  const Icon =
    categoryId === 'roads'
      ? Construction
      : categoryId === 'garbage'
        ? Trash2
        : categoryId === 'electrical'
          ? Zap
          : categoryId === 'nuisance'
            ? AlertTriangle
            : categoryId === 'water'
              ? Droplets
              : categoryId === 'drainage'
                ? Waves
                : categoryId === 'parks'
                  ? Trees
                  : MapPin;

  return (
    <div className={`${box} ${cat.accentBg} ${cat.accentText} flex shrink-0 items-center justify-center`}>
      <Icon className={iconCls} strokeWidth={1.9} />
    </div>
  );
}
