import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toast from '../index';

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>('.vtoast'));

describe('Toast', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(async () => {
        await vi.runAllTimersAsync();
        vi.useRealTimers();
        document.body.innerHTML = '';
    });

    it('shows a toast in its position with title and content', () => {
        const toast = Toast.show({ title: 'Saved', content: 'All good', position: 'bottom-left', width: 300 });

        expect(toast).toBeInstanceOf(HTMLElement);
        expect(toasts()).toHaveLength(1);
        expect(toast!.classList.contains('vtoast--bottom-left')).toBe(true);
        expect(toast!.style.bottom).toBe('0px');
        expect(toast!.style.left).toBe('0px');
        expect(toast!.style.width).toBe('300px');
        expect(toast!.querySelector('.vtoast__title')!.textContent).toBe('Saved');
        expect(toast!.querySelector('.vtoast__content')!.textContent).toBe('SavedAll good');
    });

    it('is removed after its duration and calls onclose once', async () => {
        const onclose = vi.fn();
        Toast.show({ content: 'Bye', duration: 1000, onclose });

        await vi.advanceTimersByTimeAsync(999);
        expect(onclose).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(1 + 500);
        expect(onclose).toHaveBeenCalledTimes(1);
        expect(toasts()).toHaveLength(0);
    });

    it('closing by hand cancels the timer: onclose runs once', async () => {
        const onclose = vi.fn();
        const toast = Toast.show({ content: 'Close me', duration: 3000, showclose: true, onclose })!;

        (toast.querySelector('[close-button]') as HTMLElement).click();
        await vi.advanceTimersByTimeAsync(10_000);

        expect(onclose).toHaveBeenCalledTimes(1);
        expect(toasts()).toHaveLength(0);
    });

    it('does not show a duplicate, also with a title', async () => {
        const first = Toast.show({ title: 'Hi', content: 'Same', duration: 1000 });
        const second = Toast.show({ title: 'Hi', content: 'Same', duration: 1000 });

        expect(first).not.toBeNull();
        expect(second).toBeNull();
        expect(toasts()).toHaveLength(1);

        expect(Toast.show({ title: 'Other', content: 'Same' })).not.toBeNull();
        expect(Toast.show({ title: 'Hi', content: 'Same', preventDuplicate: false })).not.toBeNull();
        expect(toasts()).toHaveLength(3);
    });

    it('a toast without duration stays after the mouse leaves it', async () => {
        const toast = Toast.show({ content: 'Sticky', duration: 0, unfocusduration: 500 })!;

        toast.dispatchEvent(new MouseEvent('mouseenter'));
        toast.dispatchEvent(new MouseEvent('mouseleave'));
        await vi.advanceTimersByTimeAsync(5000);

        expect(toasts()).toHaveLength(1);
    });

    it('hovering pauses the removal', async () => {
        const toast = Toast.show({ content: 'Hover', duration: 1000, unfocusduration: 2000 })!;

        await vi.advanceTimersByTimeAsync(500);
        toast.dispatchEvent(new MouseEvent('mouseenter'));
        await vi.advanceTimersByTimeAsync(5000);
        expect(toasts()).toHaveLength(1);

        toast.dispatchEvent(new MouseEvent('mouseleave'));
        await vi.advanceTimersByTimeAsync(2000 + 500);
        expect(toasts()).toHaveLength(0);
    });

    it('an unknown position throws before anything is added', () => {
        expect(() => Toast.show({ content: 'x', position: 'middle-left' })).toThrow(/unknown position/);
        expect(toasts()).toHaveLength(0);
    });

    it('options of one toast do not leak into the next', () => {
        Toast.show({ title: 'First', content: 'one', class: { title: 'big bold' } });
        const second = Toast.show({ content: 'two' })!;

        expect(second.querySelector('.vtoast__title')).toBeNull();
        expect(document.querySelector('.big.bold')!.textContent).toBe('First');
    });
});
