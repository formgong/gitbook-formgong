import { IntegrationError } from '@gitbook/runtime';
import type { FormgongFields } from './types';

export const SUBMIT_URL = 'https://formgong.com/submit';

/** Formgong error codes that mean the form setup needs fixing, not the reader's input. */
const CONFIGURATION_CODES = new Set([
    'missing_access_key',
    'unknown_access_key',
    'origin_not_allowed',
    'form_paused',
    'turnstile_missing',
    'turnstile_failed',
    'turnstile_not_configured',
    'email_unconfirmed_cap',
    'limit_exceeded',
]);

/** Formgong error codes that mean the reader's input was rejected. */
const INPUT_CODES = new Set(['invalid_fields', 'too_large', 'too_many_fields']);

/** Sends the filled-in fields to the Formgong form with this access key. */
export async function handleSubmit(accessKey: string, fields: FormgongFields): Promise<Response> {
    const key = accessKey.trim();
    if (!key) throw new IntegrationError('configuration_required');

    const response = await fetch(SUBMIT_URL, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ access_key: key, ...removeEmptyValues(fields) }),
    });

    if (response.ok) return response;

    const body: unknown = await response.json().catch(() => null);
    const code =
        body && typeof body === 'object' && 'code' in body && typeof body.code === 'string'
            ? body.code
            : '';

    if (response.status < 500 && CONFIGURATION_CODES.has(code)) {
        throw new IntegrationError('configuration_required');
    }
    if (response.status < 500 && INPUT_CODES.has(code)) {
        throw new IntegrationError('invalid_input');
    }
    throw new Error(`Formgong submit error: HTTP ${response.status}${code ? ` (${code})` : ''}`);
}

/** Drops empty fields so the form only receives what the reader typed. */
export function removeEmptyValues(fields: FormgongFields): Partial<FormgongFields> {
    return Object.fromEntries(
        Object.entries(fields).filter(([, value]) => typeof value === 'string' && value.trim() !== ''),
    );
}
