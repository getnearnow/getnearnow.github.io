import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import CountdownTimer from './CountdownTimer';

describe('CountdownTimer', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('shows minutes for sub-hour expiry', () => {
    const future = new Date(Date.now() + 47 * 60_000).toISOString();
    render(<CountdownTimer expiresAt={future} />);
    expect(screen.getByText('47m')).toBeInTheDocument();
  });

  it('shows hours+minutes for >1hr expiry', () => {
    const future = new Date(Date.now() + (2 * 3600 + 30 * 60) * 1000).toISOString();
    render(<CountdownTimer expiresAt={future} />);
    expect(screen.getByText('2h 30m')).toBeInTheDocument();
  });

  it('shows "expired" for past dates', () => {
    render(<CountdownTimer expiresAt={new Date(Date.now() - 1000).toISOString()} />);
    expect(screen.getByText('expired')).toBeInTheDocument();
  });

  it('ticks down over time', () => {
    const future = new Date(Date.now() + 90_000).toISOString();
    render(<CountdownTimer expiresAt={future} />);
    expect(screen.getByText(/1m/)).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(35_000); });
    expect(screen.getByText(/55s/)).toBeInTheDocument();
  });
});
