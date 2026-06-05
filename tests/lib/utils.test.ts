import { describe, it, expect } from 'vitest';
import { cn, capitalizeText } from '@/lib/utils';

describe('cn', () => {
  it('merges class names', () => {
    const result = cn('class-a', 'class-b');
    expect(result).toBe('class-a class-b');
  });

  it('merges multiple class names', () => {
    const result = cn('p-2', 'm-4', 'text-center', 'font-bold');
    expect(result).toBe('p-2 m-4 text-center font-bold');
  });

  it('deduplicates conflicting Tailwind classes (last wins)', () => {
    const result = cn('p-2', 'p-4');
    expect(result).toBe('p-4');
  });

  it('deduplicates conflicting classes with more complex examples', () => {
    const result = cn('text-sm text-red-500', 'text-lg text-blue-500');
    expect(result).toBe('text-lg text-blue-500');
  });

  it('handles falsy values', () => {
    const result = cn('base-class', null, undefined, false, 'valid-class');
    expect(result).toBe('base-class valid-class');
  });

  it('handles empty strings', () => {
    const result = cn('', 'class', '');
    expect(result).toBe('class');
  });

  it('handles conditional class objects', () => {
    const isActive = true;
    const isDisabled = false;

    const result = cn(
      'base',
      { 'active-class': isActive, 'disabled-class': isDisabled }
    );
    expect(result).toBe('base active-class');
  });

  it('handles nested conditional classes', () => {
    const result = cn(
      'base',
      { 'a': true, 'b': false },
      { 'c': 1 > 0, 'd': 0 > 1 }
    );
    expect(result).toBe('base a c');
  });

  it('handles arrays of classes', () => {
    const result = cn(['a', 'b'], 'c');
    expect(result).toBe('a b c');
  });

  it('returns empty string for no arguments', () => {
    const result = cn();
    expect(result).toBe('');
  });

  it('returns empty string for all falsy arguments', () => {
    const result = cn(null, undefined, false, '');
    expect(result).toBe('');
  });

  it('handles complex real-world example with mix of types', () => {
    const isPrimary = true;
    const isLoading = false;
    const customClass = 'my-custom-class';

    const result = cn(
      'inline-flex items-center justify-center',
      'px-4 py-2 rounded-md',
      { 'bg-blue-500 text-white': isPrimary, 'bg-gray-200': !isPrimary },
      { 'opacity-50 cursor-not-allowed': isLoading },
      customClass,
      null,
      undefined
    );

    expect(result).toContain('inline-flex');
    expect(result).toContain('items-center');
    expect(result).toContain('justify-center');
    expect(result).toContain('px-4');
    expect(result).toContain('py-2');
    expect(result).toContain('rounded-md');
    expect(result).toContain('bg-blue-500');
    expect(result).toContain('text-white');
    expect(result).toContain('my-custom-class');
    expect(result).not.toContain('null');
    expect(result).not.toContain('undefined');
    expect(result).not.toContain('bg-gray-200');
    expect(result).not.toContain('opacity-50');
    expect(result).not.toContain('cursor-not-allowed');
  });
});

describe('capitalizeText', () => {
  it('returns empty string for null', () => {
    const result = capitalizeText(null);
    expect(result).toBe('');
  });

  it('returns empty string for undefined', () => {
    const result = capitalizeText(undefined);
    expect(result).toBe('');
  });

  it('returns empty string as-is', () => {
    const result = capitalizeText('');
    expect(result).toBe('');
  });

  it('returns whitespace-only string as-is', () => {
    const result = capitalizeText('   ');
    expect(result).toBe('   ');
  });

  it('capitalizes single lowercase word', () => {
    const result = capitalizeText('hello');
    expect(result).toBe('Hello');
  });

  it('capitalizes single uppercase word and lowercases rest', () => {
    const result = capitalizeText('HELLO');
    expect(result).toBe('Hello');
  });

  it('capitalizes single mixed case word', () => {
    const result = capitalizeText('hElLo');
    expect(result).toBe('Hello');
  });

  it('capitalizes multiple words', () => {
    const result = capitalizeText('hello world');
    expect(result).toBe('Hello World');
  });

  it('capitalizes multiple uppercase words', () => {
    const result = capitalizeText('HELLO WORLD');
    expect(result).toBe('Hello World');
  });

  it('capitalizes multiple mixed case words', () => {
    const result = capitalizeText('hElLo WoRlD');
    expect(result).toBe('Hello World');
  });

  it('handles three or more words', () => {
    const result = capitalizeText('the quick brown fox');
    expect(result).toBe('The Quick Brown Fox');
  });

  it('coerces numeric input to string', () => {
    const result = capitalizeText(123);
    expect(result).toBe('123');
  });

  it('coerces zero to string', () => {
    const result = capitalizeText(0);
    expect(result).toBe('0');
  });

  it('coerces negative number to string', () => {
    const result = capitalizeText(-42);
    expect(result).toBe('-42');
  });

  it('coerces float to string', () => {
    const result = capitalizeText(3.14);
    expect(result).toBe('3.14');
  });

  it('handles word with leading/trailing spaces', () => {
    const result = capitalizeText('  hello  ');
    expect(result).toBe('  Hello  ');
  });

  it('handles word with internal multiple spaces', () => {
    const result = capitalizeText('hello  world');
    expect(result).toBe('Hello  World');
  });

  it('handles tab characters as part of a single word', () => {
    // Tab is not a space, so it's treated as part of the word
    const result = capitalizeText('hello\tworld');
    // Since \t is not a space, the entire string is treated as one "word"
    // and only the first character is capitalized
    expect(result).toBe('Hello\tworld');
  });

  it('handles hyphenated words as separate words', () => {
    const result = capitalizeText('state-of-the-art');
    expect(result).toBe('State-of-the-art');
  });

  it('handles apostrophes', () => {
    const result = capitalizeText("it's a test");
    expect(result).toBe("It's A Test");
  });

  it('handles real-world vehicle-related terms', () => {
    expect(capitalizeText('oil change')).toBe('Oil Change');
    expect(capitalizeText('BRAKE INSPECTION')).toBe('Brake Inspection');
    expect(capitalizeText('tire rotation')).toBe('Tire Rotation');
    expect(capitalizeText('battery check')).toBe('Battery Check');
    expect(capitalizeText('TRANSMISSION SERVICE')).toBe('Transmission Service');
  });

  it('handles names correctly', () => {
    expect(capitalizeText('john doe')).toBe('John Doe');
    expect(capitalizeText('JANE SMITH')).toBe('Jane Smith');
    expect(capitalizeText('robert johnson')).toBe('Robert Johnson');
  });
});
