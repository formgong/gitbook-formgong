# Formgong for GitBook

A GitBook integration that adds a contact or feedback form block to your published GitBook docs. Readers fill in the form on the page, and each message goes to your [Formgong](https://formgong.com/) account. From there it reaches you by email, Telegram, Slack, Discord, Google Sheets or a webhook, with spam filtered out first.

## Set up

1. Create a free account at [formgong.com](https://formgong.com/) and add a form.
2. Copy the form's access key from its install step in the dashboard.
3. In GitBook, install the **Formgong** integration on a space and paste the access key. Choose which fields to show: name, email and message (all three are on by default).
4. In the editor, insert the **Formgong form** block where the form should appear, then publish.

## What is sent

Only the fields the reader fills in, plus your access key. The block sends them from GitBook's servers to `https://formgong.com/submit` as JSON. It sends nothing else about the reader.

## Form settings that block it

GitBook sends the message from its own servers, not from the reader's browser. So on the Formgong side:

- Leave **Allowed domains** empty for this form. Otherwise messages are refused and the block shows GitBook's "configuration needs attention" message.
- Leave **Require Cloudflare Turnstile** off. A server cannot solve the check, so messages are refused the same way.
- Leave **Require browser signals** off. Otherwise messages are accepted but land in Spam.

## Develop

```bash
bun install
bun run typecheck
bun test
```

Publish with the GitBook CLI (`gitbook auth`, then `gitbook publish .`) after setting `organization` in `gitbook-manifest.yaml` to your GitBook organization id.

## Links

- [Formgong](https://formgong.com/)
- [Formgong docs](https://formgong.com/en/docs/)

## License

MIT
