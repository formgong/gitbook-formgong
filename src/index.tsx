import { createIntegration, createComponent } from '@gitbook/runtime';

import { handleSubmit } from './utils';
import type { FormgongAction, FormgongConfiguration, FormgongContext, FormgongState } from './types';

const formgongBlock = createComponent<
    Record<string, string>,
    FormgongState,
    FormgongAction,
    FormgongContext
>({
    componentId: 'formgong',
    initialState: {
        name: '',
        email: '',
        message: '',
        formSubmitted: false,
    },
    action: async (element, action, context) => {
        switch (action.action) {
            case 'submit': {
                if (element.state.formSubmitted) return element;

                const configuration = context.environment.spaceInstallation?.configuration as
                    | FormgongConfiguration
                    | undefined;
                if (!configuration?.access_key) return element;

                await handleSubmit(configuration.access_key, {
                    name: element.state.name,
                    email: element.state.email,
                    message: element.state.message,
                });

                return {
                    state: {
                        name: '',
                        email: '',
                        message: '',
                        formSubmitted: true,
                    },
                };
            }
        }
    },
    render: async (element, context) => {
        const configuration = (context.environment.spaceInstallation?.configuration ??
            {}) as FormgongConfiguration;

        if (!configuration.access_key) {
            return (
                <block>
                    <text>
                        Add your Formgong form access key in this integration's settings to show the
                        form.
                    </text>
                </block>
            );
        }

        if (element.state.formSubmitted) {
            return (
                <block>
                    <text>Thanks, your message was sent.</text>
                </block>
            );
        }

        const showName = configuration.name !== false;
        const showEmail = configuration.email !== false;
        const showMessage = configuration.message !== false;

        return (
            <block>
                <hstack>
                    {showName ? (
                        <box grow={1}>
                            <input
                                label="Name"
                                element={
                                    <textinput
                                        state="name"
                                        inputType="text"
                                        placeholder="Your name"
                                    />
                                }
                            />
                        </box>
                    ) : null}
                    {showEmail ? (
                        <box grow={1}>
                            <input
                                label="Email"
                                element={
                                    <textinput
                                        state="email"
                                        inputType="text"
                                        placeholder="you@example.com"
                                    />
                                }
                            />
                        </box>
                    ) : null}
                </hstack>
                {showMessage ? (
                    <input
                        label="Message"
                        element={
                            <textinput
                                state="message"
                                inputType="text"
                                placeholder="Your message"
                                multiline={true}
                            />
                        }
                    />
                ) : null}
                <button label="Send" onPress={{ action: 'submit' }} style="primary" />
            </block>
        );
    },
});

export default createIntegration({
    components: [formgongBlock],
});
