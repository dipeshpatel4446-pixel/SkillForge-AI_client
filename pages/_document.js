import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="UTF-8" />
        <meta name="description" content="SkillForge — Turn your skills into profitable startups with AI-powered market intelligence" />
        <meta name="keywords" content="startup ideas, AI business ideas, skill to startup, freelance ideas, side hustle" />
        <meta property="og:title" content="SkillForge — AI Startup Builder" />
        <meta property="og:description" content="Transform your skills into validated startup ideas with AI + market data" />
        <meta property="og:type" content="website" />
        <meta name="theme-color" content="#050810" />
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}