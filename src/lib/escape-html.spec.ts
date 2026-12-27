import { describe, expect, it } from 'vitest';
import { escapeHtml } from './escape-html';

describe('escapeHtml', () => {
  it('turns markup into plain text', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  });

  it('escapes each character once', () => {
    expect(escapeHtml("R&D <O'Brien> &lt;")).toBe('R&amp;D &lt;O&#39;Brien&gt; &amp;lt;');
  });

  it('leaves ordinary names alone and shows nothing for missing ones', () => {
    expect(escapeHtml('Zoë Khan')).toBe('Zoë Khan');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(null)).toBe('');
  });
});
