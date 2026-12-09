import { Body, Heading, Screen, Title } from '@/components/ui';

// PLACEHOLDER wording: have the editorial team review before launch.
export default function Guidelines() {
  return (
    <Screen>
      <Title>Submission guidelines</Title>
      <Body>
        SIRAT features real voices from our readers. We welcome personal stories, reflections and ideas that fit the
        current theme.
      </Body>
      <Heading>What we look for</Heading>
      <Body>• Honest, personal writing in your own words{'\n'}• A clear connection to the theme{'\n'}• Respect for the people in your story</Body>
      <Heading>What we can't publish</Heading>
      <Body>
        • Hate speech, harassment or bullying{'\n'}• Naming or showing private people without their consent{'\n'}• Copied or
        AI-generated work presented as your own{'\n'}• Explicit content, or anything that breaks Malaysian law
      </Body>
      <Heading>Sensitive topics</Heading>
      <Body>
        You may write about difficult experiences. If your story touches on topics like grief, health or abuse, our editors
        may contact you before publishing to make sure you are comfortable.
      </Body>
      <Heading>Privacy</Heading>
      <Body>
        Your email and phone number are only used to contact you about your story and are never printed. You choose how
        you are credited: full name, pen name or anonymous.
      </Body>
      <Heading>Review and selection</Heading>
      <Body>
        Every submission is read by the SIRAT editorial team. You can follow its status in the app. Selected stories may be
        lightly edited for length and clarity. You can withdraw your story any time before it is selected.
      </Body>
    </Screen>
  );
}
