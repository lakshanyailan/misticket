import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Heading, Inline, Lozenge, SectionMessage, Stack, Text, useProductContext,
} from '@forge/react';
import { requestJira } from '@forge/bridge';

const parse = (body) => {
  try {
    const v = JSON.parse(body.slice(body.indexOf('{'), body.lastIndexOf('}') + 1));
    return typeof v.confidence === 'number' ? v : null;
  } catch {
    return null;
  }
};

const List = ({ title, items }) =>
  Array.isArray(items) && items.length ? (
    <Stack space="space.050">
      <Heading size="xsmall">{title}</Heading>
      {items.map((t, i) => <Text key={i}>{String(t)}</Text>)}
    </Stack>
  ) : null;

const App = () => {
  const key = useProductContext()?.extension?.issue?.key;
  const [state, setState] = useState({ loading: true });

  const load = async () => {
    setState({ loading: true });
    try {
      const res = await requestJira(`/rest/api/2/issue/${key}/comment?orderBy=-created&maxResults=50`);
      if (!res.ok) throw new Error(`status ${res.status}`);
      const { comments } = await res.json();
      // Only trust verdicts posted by an app (Automation), not typed by a person.
      const verdict = comments
        .filter((c) => c.author?.accountType === 'app')
        .map((c) => parse(c.body))
        .find(Boolean);
      setState({ verdict });
    } catch (e) {
      setState({ error: e.message });
    }
  };

  useEffect(() => { if (key) load(); }, [key]);

  if (state.loading) return <Text>Loading triage result…</Text>;
  if (state.error) return <SectionMessage appearance="error"><Text>Could not read this ticket’s comments ({state.error}).</Text></SectionMessage>;

  const v = state.verdict;
  if (!v) {
    return (
      <Stack space="space.100">
        <Text>No triage result yet. It appears after the automation rule runs.</Text>
        <Button onClick={load}>Refresh</Button>
      </Stack>
    );
  }

  const sure = v.confidence >= 0.8;
  return (
    <Stack space="space.200">
      <SectionMessage appearance={sure ? 'success' : 'warning'} title={sure ? 'Confident verdict' : 'Needs a human check'}>
        <Text>Confidence: {Math.round(v.confidence * 100)}%</Text>
      </SectionMessage>
      <Inline space="space.100">
        <Lozenge appearance="inprogress">{String(v.category)}</Lozenge>
        <Lozenge appearance="moved">{String(v.priority)}</Lozenge>
        <Lozenge>{String(v.queue)}</Lozenge>
      </Inline>
      {v.duplicateOf ? <Text>Possible duplicate of {String(v.duplicateOf)}</Text> : null}
      {v.question ? <Text>Question for the customer: {String(v.question)}</Text> : null}
      <List title="Why" items={v.reasons} />
      <List title="Evidence from the ticket" items={v.evidence} />
      <List title="Missing information" items={v.missingInfo} />
      <Button onClick={load}>Refresh</Button>
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
