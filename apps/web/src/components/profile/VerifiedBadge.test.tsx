import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import VerifiedBadge from './VerifiedBadge';

describe('VerifiedBadge', () => {
  it('renders work badge with label', () => {
    render(<VerifiedBadge type="work" />);
    expect(screen.getByText('Work verified')).toBeInTheDocument();
  });

  it('renders student badge', () => {
    render(<VerifiedBadge type="student" />);
    expect(screen.getByText('Student')).toBeInTheDocument();
  });

  it('renders LinkedIn badge', () => {
    render(<VerifiedBadge type="linkedin" />);
    expect(screen.getByText('LinkedIn')).toBeInTheDocument();
  });

  it('renders nothing for unknown type', () => {
    const { container } = render(<VerifiedBadge type="alien" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('compact mode hides label', () => {
    render(<VerifiedBadge type="work" compact />);
    expect(screen.queryByText('Work verified')).not.toBeInTheDocument();
  });
});
