import type { PolicyConfig, QuietWindow } from '../../shared/types.js';

const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const minute = 60_000;

export function validateQuietHours(value: unknown): QuietWindow[] {
  if (!Array.isArray(value) || value.length > 12) throw new Error('INVALID_QUIET_HOURS');
  return value.map(row => {
    if (!row || !['daily', 'weekdays', 'weekends'].includes(row.days) ||
        typeof row.start !== 'string' || !clock.test(row.start) ||
        typeof row.end !== 'string' || !clock.test(row.end) || row.start === row.end) {
      throw new Error('INVALID_QUIET_HOURS');
    }
    return { days: row.days, start: row.start, end: row.end };
  });
}

function applies(group: QuietWindow['days'], day: number) {
  return group === 'daily' || (group === 'weekends') === (day === 0 || day === 6);
}

// Cache only until the next transition. Scan real minutes so skipped and
// repeated local times follow the family clock, including on DST Sundays.
export class QuietHours {
  private cached?: { key: string; from: number; until: number; active: boolean };

  status({ timezone, quietHours }: PolicyConfig, now: number) {
    if (!quietHours.length) return { active: false, changesAtMs: null };
    const key = JSON.stringify([timezone, quietHours]);
    const cached = this.cached;
    if (cached && cached.key === key && now >= cached.from && now < cached.until) {
      return { active: cached.active, changesAtMs: Number.isFinite(cached.until) ? cached.until : null };
    }
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const matches = (time: number) => {
      const parts = formatter.formatToParts(time);
      const part = (type: string) => parts.find(p => p.type === type)!.value;
      const day = days.indexOf(part('weekday'));
      const local = part('hour') + ':' + part('minute');
      return quietHours.some(({ days, start, end }) =>
        start < end
          ? applies(days, day) && start <= local && local < end
          : (applies(days, day) && local >= start) ||
            (applies(days, (day + 6) % 7) && local < end)
      );
    };
    const from = Math.floor(now / minute) * minute;
    const active = matches(from);
    for (let i = 1; i <= 8 * 1440; i++) {
      const until = from + i * minute;
      if (matches(until) !== active) {
        this.cached = { key, from, until, active };
        return { active, changesAtMs: until };
      }
    }
    // Overlapping windows can cover the entire week.
    this.cached = { key, from, until: Infinity, active };
    return { active, changesAtMs: null };
  }
}
