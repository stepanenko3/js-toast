// Small helpers instead of @stepanenko3/js-utils, which itself depends on this package.
function extend<T extends object>(target: T, source: Partial<T>): T {
    const result: any = { ...target };

    for (const [key, value] of Object.entries(source ?? {})) {
        result[key] = Object.prototype.toString.call(value) === '[object Object]'
            && Object.prototype.toString.call(result[key]) === '[object Object]'
            ? extend(result[key], value as any)
            : value;
    }

    return result;
}

function listen(element: HTMLElement, eventName: string, fn: (e: Event) => void, options: AddEventListenerOptions = {}) {
    element.addEventListener(eventName, fn, options);

    return { unsubscribe: () => element.removeEventListener(eventName, fn, options) };
}

const POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];

export interface ToastOptions {
    title: string,
    content: string,
    width: number,
    margin: number,
    elementsStyle: string,
    backgroundColor: string,
    duration: number,
    unfocusduration: number,
    position: string,
    showclose: boolean,
    progressbar: string,
    opacity: string | number,
    preventDuplicate: boolean,
    onclose: () => void,
    class: { title: string },
}

export interface ToastElement extends HTMLElement {
    closeButtonElement?: HTMLElement,
    progressBarWrapper?: HTMLElement,
    progressbarElement?: HTMLElement,
    progressbarType?: string,
    removeTimeout?: ReturnType<typeof setTimeout>,
    listeners?: { unsubscribe: () => void }[],
    closing?: boolean,
    duplicateKey?: string,
}

export default class Toast {
    private static options: ToastOptions = {
        title: '',
        content: '',
        width: 350,
        margin: 10,
        elementsStyle: 'dark',
        backgroundColor: '#fff',
        duration: 5000,
        unfocusduration: 1000,
        position: 'top-right',
        showclose: false,
        progressbar: 'hidden',
        opacity: '1',
        preventDuplicate: true,
        onclose: () => { },
        class: {
            title: 'vtoast__title',
        },
    };

    private static toasts: Record<string, ToastElement[]> = {
        'top-left': [],
        'top-center': [],
        'top-right': [],
        // 'middle-left': [],
        // 'middle-center': [],
        // 'middle-right': [],
        'bottom-left': [],
        'bottom-center': [],
        'bottom-right': [],
    };

    public static show(args: Partial<ToastOptions>): ToastElement | null {
        return Toast._show(extend(Toast.options, args));
    }

    private static _duplicateKey(options: ToastOptions): string {
        return `${options.title}\u0000${options.content}`;
    }

    private static _findDuplicates(options: ToastOptions): ToastElement[] {
        const key = Toast._duplicateKey(options);

        return (Toast.toasts[Toast.getPosition(options).join('-')] ?? [])
            .filter((toast) => !toast.closing && toast.duplicateKey === key);
    }

    private static _show(options: ToastOptions): ToastElement | null {
        const position = Toast.getPosition(options);

        // Checked before anything is added to the page.
        if (!POSITIONS.includes(position.join('-'))) {
            throw new Error(`vtoast: error, unknown position ${options.position}.`);
        }

        if (options.preventDuplicate) {
            const duplicates = Toast._findDuplicates(options);

            if (duplicates.length) {
                duplicates.forEach((duplicate) => Toast._resetTimer(duplicate, options));

                return null;
            }
        }

        const toast = Toast._createToastElement(options);

        document.body.append(toast);

        if (position[0] === 'top') {
            toast.style.top = '0';
        } else if (position[0] === 'bottom') {
            toast.style.bottom = '0';
        } else {
            throw new Error('vtoast: error, unknown vertical position attribute ' + position[0] + '.');
        }

        if (position[1] === 'left') {
            toast.style.left = '0';
        } else if (position[1] === 'right') {
            toast.style.right = '0';
        } else if (position[1] === 'center') {
            toast.style.left = 'calc(50vw - (' + options.width + 'px / 2) - ' + options.margin + 'px)';
        } else {
            throw new Error('vtoast: error, unknown horizontal position attribute ' + position[1] + '.');
        }

        toast.style.width = options.width + 'px';
        toast.style.margin = options.margin + 'px';

        toast.style.setProperty('--vtoast-bg', options.backgroundColor || '');
        toast.style.opacity = '' + options.opacity;

        if (options.duration) {
            Toast._remove(toast, options.duration, options);

            toast.listeners?.push(listen(toast, 'mouseenter', function () {
                Toast._cancelRemove(toast);

                if (toast.progressbarType !== 'hidden' && toast.progressbarElement) {
                    toast.progressbarElement.style.transition = 'none';
                    toast.progressbarElement.style.width = '0';
                }
            }));
        }

        // A toast without duration stays until closed, also after the mouse leaves it.
        if (options.duration && options.unfocusduration) {
            toast.listeners?.push(listen(toast, 'mouseleave', function () {
                if (toast.progressbarType !== 'hidden') {
                    setTimeout(() => {
                        if (toast.progressbarElement && options.unfocusduration) {
                            toast.progressbarElement.style.transition = `width ${options.unfocusduration / 1000}s linear`;
                            toast.progressbarElement.style.width = '100%';
                        }
                    });
                }

                Toast._remove(toast, (options.unfocusduration || 0), options);
            }));
        }

        if (toast.closeButtonElement) {
            toast.listeners?.push(listen(toast.closeButtonElement, 'click', () => Toast._remove(toast, 0, options), {
                once: true,
            }));
        }

        if (toast.progressbarType !== 'hidden' && options.duration) {
            window.requestAnimationFrame(function () {
                if (toast.progressbarElement && options.duration) {
                    toast.progressbarElement.style.transition = `width ${options.duration / 1000}s linear`;
                    toast.progressbarElement.style.width = '100%';
                }
            });
        }

        Toast.toasts[position.join('-')].push(toast);

        Toast._movingToasts(options);

        window.requestAnimationFrame(() => toast.classList.remove('vtoast--in'));

        return toast;
    }

    private static _resetTimer(toast: ToastElement, options: ToastOptions): void {
        Toast._cancelRemove(toast);

        if (toast.progressbarType !== 'hidden' && toast.progressbarElement) {
            toast.progressbarElement.style.transition = 'none';
            toast.progressbarElement.style.width = '0';
        }

        if (options.duration) {
            window.requestAnimationFrame(function () {
                if (toast.progressbarType !== 'hidden' && toast.progressbarElement && options.duration) {
                    toast.progressbarElement.style.transition = `width ${options.duration / 1000}s linear`;
                    toast.progressbarElement.style.width = '100%';
                }

                Toast._remove(toast, options.duration || 0, options);
            });
        }
    }

    private static _createToastElement(options: ToastOptions): ToastElement {
        const toastContainer: ToastElement = document.createElement('div');
        const contentContainer = document.createElement('div');

        if (options.showclose) {
            const closeButtonElement = document.createElement('i');
            closeButtonElement.setAttribute('close-button', ' ');
            closeButtonElement.classList.add('vtoast__close');

            toastContainer.closeButtonElement = closeButtonElement;
        }

        if (options.progressbar !== 'hidden') {
            const progressBarWrapper = document.createElement('div');
            progressBarWrapper.classList.add('progressbar', 'progressbar--sm');

            const progressBarElement = document.createElement('div');
            progressBarElement.classList.add('progressbar__line');

            progressBarWrapper.append(progressBarElement);

            toastContainer.progressBarWrapper = progressBarWrapper;
            toastContainer.progressbarElement = progressBarElement;
            toastContainer.progressbarType = options.progressbar;
        }

        toastContainer.classList.add(
            'vtoast',
            `vtoast--${options.elementsStyle}`,
            `vtoast--${options.position}`,
            'vtoast--in',
        );

        contentContainer.classList.add('vtoast__content');

        if (options.showclose && toastContainer.closeButtonElement) {
            toastContainer.append(toastContainer.closeButtonElement);
        }

        if (options.progressbar === 'top' && toastContainer.progressBarWrapper) {
            toastContainer.append(toastContainer.progressBarWrapper);
        }

        if (options.title) {
            const titleContainer = document.createElement('span');
            titleContainer.classList.add(...options.class.title.split(' ').filter(Boolean));
            titleContainer.innerHTML = options.title;

            contentContainer.append(titleContainer);
        }

        contentContainer.innerHTML += options.content;

        toastContainer.append(contentContainer);

        if (options.progressbar === 'bottom' && toastContainer.progressBarWrapper) {
            toastContainer.append(toastContainer.progressBarWrapper);
        }

        toastContainer.listeners = [];
        toastContainer.duplicateKey = Toast._duplicateKey(options);

        return toastContainer;
    }

    private static _movingToasts(options: ToastOptions): void {
        const position = Toast.getPosition(options);

        const toasts = Toast.toasts[position.join('-')]
            .slice().reverse();

        let offset = 0;

        for (const toastEl of toasts) {
            const currentOffset = toastEl.offsetHeight + options.margin;
            const direction = position[0] === 'top' ? 1 : -1;

            toastEl.style.transform = `translate3d(0, ${offset * direction}px, 0)`;

            offset += currentOffset;
        }
    }

    private static getPosition(options: ToastOptions): string[] {
        const position = options.position?.split('-');
        const vPosition: string = position && position[0] ? position[0] : 'bottom';
        const hPosition: string = position && position[1] ? position[1] : 'right';

        return [vPosition, hPosition];
    }

    private static _remove(toast: ToastElement, delay: number, options: ToastOptions): void {
        // Only one pending removal: closing by hand cancels the timer, so onclose runs once.
        Toast._cancelRemove(toast);

        toast.removeTimeout = setTimeout(function () {
            if (toast.closing) {
                return;
            }

            toast.closing = true;
            toast.classList.add('vtoast--out');
            toast.listeners?.forEach((listener) => listener.unsubscribe());

            if (options.onclose) {
                options.onclose();
            }

            setTimeout(function () {
                toast.remove();

                const toasts = Toast.toasts[Toast.getPosition(options).join('-')];
                const index = toasts.indexOf(toast);

                if (index > -1) {
                    toasts.splice(index, 1);
                }

                window.requestAnimationFrame(() => Toast._movingToasts(options));
            }, 500);
        }, delay);
    }

    private static _cancelRemove(toast: ToastElement): void {
        clearTimeout(toast.removeTimeout);
    }
}
