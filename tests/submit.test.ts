import { afterEach, expect, it, mock } from 'bun:test';
import { ExposableError } from '@gitbook/runtime';
import { SUBMIT_URL, handleSubmit, removeEmptyValues } from '../src/utils';

const ORIGINAL_FETCH = globalThis.fetch;
const INPUT = { name: 'Test', email: 'test@example.test', message: 'Hello' };

afterEach(() => {
    globalThis.fetch = ORIGINAL_FETCH;
});

it('posts the access key and filled fields as JSON to Formgong', async () => {
    const fetchMock = mock(async (_url: string, _init: RequestInit) =>
        Response.json({ success: true, id: 'sub_1' }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await handleSubmit('  fk_test  ', { ...INPUT, name: '' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(SUBMIT_URL);
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Accept).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({
        access_key: 'fk_test',
        email: 'test@example.test',
        message: 'Hello',
    });
});

it('asks for configuration when the access key is blank, without calling Formgong', async () => {
    const fetchMock = mock(async () => Response.json({ success: true }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    await expect(handleSubmit('   ', INPUT)).rejects.toMatchObject({
        reason: 'configuration_required',
        code: 424,
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);
});

it.each(['unknown_access_key', 'origin_not_allowed', 'form_paused', 'turnstile_missing'])(
    'reports %s as a configuration problem',
    async (code) => {
        globalThis.fetch = mock(async () =>
            Response.json({ success: false, code, message: 'private' }, { status: 403 }),
        ) as unknown as typeof fetch;
        await expect(handleSubmit('fk_test', INPUT)).rejects.toMatchObject({
            reason: 'configuration_required',
            code: 424,
        });
    },
);

it('reports rejected fields as invalid input', async () => {
    globalThis.fetch = mock(async () =>
        Response.json({ success: false, code: 'invalid_fields' }, { status: 422 }),
    ) as unknown as typeof fetch;
    await expect(handleSubmit('fk_test', INPUT)).rejects.toMatchObject({
        reason: 'invalid_input',
        code: 422,
    });
});

it.each([
    () => new Response(null, { status: 503 }),
    () => new Response('<html>private</html>', { status: 400 }),
    () => Response.json({ success: false, code: 'rate_limited' }, { status: 429 }),
    () => Response.json({ success: false, code: 'unknown_access_key' }, { status: 500 }),
])('keeps outages and unknown answers unexpected', async (response) => {
    globalThis.fetch = mock(async () => response()) as unknown as typeof fetch;
    const error = await handleSubmit('fk_test', INPUT).catch((error) => error);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(ExposableError);
});

it('drops empty and whitespace-only fields', () => {
    expect(removeEmptyValues({ name: ' ', email: 'a@b.test', message: '' })).toEqual({
        email: 'a@b.test',
    });
});
