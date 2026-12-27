import type { RuntimeContext, RuntimeEnvironment } from '@gitbook/runtime';

export type FormgongFields = {
    name: string;
    email: string;
    message: string;
};

export type FormgongConfiguration = {
    access_key?: string;
    name?: boolean;
    email?: boolean;
    message?: boolean;
};

export type FormgongState = FormgongFields & {
    formSubmitted: boolean;
};

export type FormgongEnvironment = RuntimeEnvironment<FormgongConfiguration>;
export type FormgongContext = RuntimeContext<FormgongEnvironment>;

export type FormgongAction = {
    action: 'submit';
};
