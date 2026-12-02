import { describe, expect, it } from 'vitest';
import { checkAvailability, minutesToLabel, type Booking, type Room } from './availability';

const rooms: Room[] = [
  { id: 'open', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false },
  { id: 'blocked', name: 'C-305', building: 'Business Block', capacity: 60, blocked: true },
  { id: 'other', name: 'E-402', building: 'Arts Center', capacity: 30, blocked: false },
];

const bookings: Booking[] = [
  { id: 'b1', room: 'open', start: 600, end: 660, title: 'Intro to Algorithms' },
  { id: 'b2', room: 'other', start: 720, end: 780, title: 'Painting Workshop' },
];

const CURRENT_TIME = 480; // 8:00 AM

function check(roomId: string, start: number, end: number) {
  return checkAvailability(roomId, start, end, CURRENT_TIME, rooms, bookings);
}

describe('checkAvailability', () => {
  it('rejects a request whose start is not after the current time', () => {
    const result = check('other', 450, 510);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC1] Start time must be after the current time');
  });

  it('rejects a start exactly at the current time', () => {
    const result = check('other', CURRENT_TIME, 540);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC1]');
  });

  it('rejects a reversed interval', () => {
    const result = check('other', 660, 600);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC1] Invalid interval');
  });

  it('rejects an interval with equal start and end', () => {
    const result = check('other', 600, 600);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC1] Invalid interval');
  });

  it('rejects a 121-minute request', () => {
    const result = check('other', 540, 661);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC2]');
    expect(result.reason).toContain('121 minutes');
  });

  it('shows actionable feedback for a 121-minute request (refs #2)', () => {
    const result = check('other', 540, 661);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC2]');
    expect(result.reason).toContain('121 minutes');
    expect(result.reason).toContain('1 minute over');
    expect(result.reason).toContain('end it at 11:00 AM');
  });

  it('does not suggest an end time that would overlap a booking (refs #4)', () => {
    const result = check('open', 540, 661);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC2]');
    expect(result.reason).toContain('1 minute over');
    expect(result.reason).toContain('Shorten your request by at least 1 minute');
    expect(result.reason).not.toContain('end it at');
  });

  it('keeps the concrete end-time suggestion when the suggested slot is free (refs #4)', () => {
    const result = check('other', 540, 661);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('for example end it at 11:00 AM');
  });

  it('uses plural wording for a 130-minute overflow (refs #3, AI review T1)', () => {
    const result = check('other', 540, 670);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('130 minutes');
    expect(result.reason).toContain('10 minutes over');
  });

  it('accepts a 120-minute request', () => {
    const result = check('other', 540, 660);
    expect(result.available).toBe(true);
    expect(result.reason).toBe('E-402 is available from 9:00 AM to 11:00 AM.');
  });

  it('rejects a blocked room', () => {
    const result = check('blocked', 540, 600);
    expect(result.available).toBe(false);
    expect(result.reason).toBe('[AC3] C-305 is currently blocked and cannot be booked.');
  });

  it('rejects an interval that overlaps an existing booking', () => {
    const result = check('open', 620, 680);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC4]');
    expect(result.reason).toContain('"Intro to Algorithms"');
  });

  it('allows an interval that ends exactly when a booking starts', () => {
    const result = check('open', 540, 600);
    expect(result.available).toBe(true);
  });

  it('allows an interval that starts exactly when a booking ends', () => {
    const result = check('open', 660, 720);
    expect(result.available).toBe(true);
  });

  it('labels midnight at 0 minutes as 12:00 AM', () => {
    expect(minutesToLabel(0)).toBe('12:00 AM');
  });

  it('labels noon at 720 minutes as 12:00 PM', () => {
    expect(minutesToLabel(720)).toBe('12:00 PM');
  });

  it('labels the valid 1440-minute endpoint as 12:00 AM, not 12:00 PM', () => {
    expect(minutesToLabel(1440)).toBe('12:00 AM');
  });

  it('accepts an otherwise valid interval ending exactly at 24:00 and labels it 12:00 AM', () => {
    const result = check('other', 1380, 1440);
    expect(result.available).toBe(true);
    expect(result.reason).toContain('12:00 AM');
  });

  it('rejects an interval ending at 1441 minutes', () => {
    const result = check('other', 1380, 1441);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('[AC1] Invalid interval');
  });

  it('does not modify rooms or bookings', () => {
    const roomsBefore = structuredClone(rooms);
    const bookingsBefore = structuredClone(bookings);

    check('open', 620, 680);
    check('other', 540, 660);
    check('blocked', 540, 600);

    expect(rooms).toEqual(roomsBefore);
    expect(bookings).toEqual(bookingsBefore);
  });
});
