import type { ComparisonTexts } from '@/lib/comparisons/texts';

import type { Locale } from '../types';
import { en } from './en';
import { uk } from './uk';
import { zhCN } from './zhCN';

/**
 * The texts of `/comparisons/payments` by language. They stay out of the dictionaries, which every page of the hub sends
 * to the browser: the page hands those of its language to its content.
 */
export const paymentsComparisonTexts: Record<Locale, ComparisonTexts> = { en, uk, 'zh-CN': zhCN };
