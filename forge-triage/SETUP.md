# Setup

1. `npm install`
2. `forge register ticket-organizer` (writes your app id into manifest.yml)
3. `forge deploy -e production`
4. `forge install -e production` (choose Jira and your site)

## Automation rule (Jira > Project settings > Automation)

- Trigger: Work item (issue) created
- Action: Use Rovo agent > Ticket Triage. Prompt:
  `Triage {{issue.key}}. Summary: {{issue.summary}} Description: {{issue.description}}`
- Action: Add comment: `{{agentResponse}}` (internal note in a service project)

## Try it

Create a ticket, wait about a minute, open it, add the "AI Triage" panel and press Refresh.
Create a second similar ticket to see duplicate detection.
