import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#7A1F2B" />
        <link rel="icon" href="/logo.png" type="image/png" />
        <meta
          name="description"
          content="MCP Mall — your one-stop destination for shopping, dining, and entertainment. Explore tenants, events, and promotions all in one place."
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
