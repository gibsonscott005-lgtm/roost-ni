import * as React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { button, card, container, dot, footnote, heading, main, paragraph, tag, wordmark } from './brutal-styles'

interface Props {
  score?: number
  band?: string
  bandNote?: string
  gaps?: { area: string; gap: string }[]
  dated?: { title: string; text: string }[]
  updates?: boolean
}

const strong: React.CSSProperties = { fontWeight: 700 }

const AuditResult = ({ score = 0, band = 'Your result', bandNote = '', gaps = [], dated = [], updates = false }: Props) => (
  <Html lang="en-GB" dir="ltr">
    <Head />
    <Preview>{`Your Northern Ireland compliance check: ${score} out of 100 — ${band}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>
          Roost<span style={dot}>NI</span>
        </Text>
        <Section style={card}>
          <Text style={tag}>{'// Your compliance check result'}</Text>
          <Heading style={heading}>{`${score} out of 100 — ${band}`}</Heading>
          {bandNote ? <Text style={paragraph}>{bandNote}</Text> : null}

          <Text style={{ ...paragraph, ...strong }}>
            {gaps.length === 0 ? 'Nothing outstanding on your answers.' : `${gaps.length} ${gaps.length === 1 ? 'gap' : 'gaps'} to close`}
          </Text>
          {gaps.map((g) => (
            <Text key={g.area} style={paragraph}>
              <span style={strong}>{g.area}:</span> {g.gap}
            </Text>
          ))}

          {dated.length > 0 ? (
            <>
              <Text style={{ ...paragraph, ...strong }}>Your dates, from the start date you gave</Text>
              {dated.map((d) => (
                <Text key={d.title} style={paragraph}>
                  <span style={strong}>{d.title}:</span> {d.text}
                </Text>
              ))}
            </>
          ) : null}

          <Text style={paragraph}>
            Next step: add the home you already rent out. It stays private and is never advertised
            unless you choose to. Billing is not switched on yet. Nothing is charged and no card is
            taken.
          </Text>
          <Button href="https://roostni.co.uk/tenanted" style={button}>
            Add my tenanted home
          </Button>
        </Section>
        <Text style={footnote}>
          You asked for this result on roostni.co.uk. It is the only email we send about it.
          {updates ? ' You also ticked the box for occasional updates for Northern Ireland landlords.' : ''} This
          is a self-check based on your own answers, using a start date that may be approximate. It is
          not legal advice.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: AuditResult,
  subject: (data: Record<string, any>) =>
    `Your Northern Ireland compliance check: ${data?.['score'] ?? 0} out of 100`,
  displayName: 'Compliance check result',
  previewData: {
    score: 67,
    band: 'Mostly there',
    bandNote: 'The core is in place. A handful of documents and dates would be hard to produce at short notice.',
    gaps: [{ area: 'Tenancy Information Notice', gap: 'No Tenancy Information Notice on file.' }],
    dated: [{ title: 'Tenancy Information Notice', text: 'Counting 28 days from 1 March 2024, the notice was due by 29 March 2024. That date has passed.' }],
    updates: false,
  },
} satisfies TemplateEntry

export default AuditResult
