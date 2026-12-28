import { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useLang } from '@/lib/i18n';
import { STUDIO_HTML } from '@/lib/studioHtml';

/** The studio's three.js, resolved once at load, before the router changes the address. */
function studioThreeUrl(): string {
  // The address the page was first opened at: the app rewrites the address later, which would move the base.
  const nav = typeof performance !== 'undefined' ? (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined) : undefined;
  return new URL('three.min.js', nav?.name ?? document.baseURI).href;
}
const STUDIO_SRC = typeof document === 'undefined' ? STUDIO_HTML : STUDIO_HTML.replace('src="three.min.js"', `src="${studioThreeUrl()}"`);

/** Rotatable 3D merch (same models as the website), shown in a sandboxed frame. */
export function Merch3D() {
  const { lang } = useLang();
  const { width } = useWindowDimensions();
  const ref = useRef<HTMLIFrameElement>(null);
  const narrow = width < 680;
  const inner = Math.min(width, 960) - 48;
  const height = narrow ? inner + 410 : Math.min(580, inner * 0.58);

  useEffect(() => {
    ref.current?.contentWindow?.postMessage({ inkspireLang: lang }, '*');
  }, [lang]);

  return (
    <View style={{ height, borderRadius: 18, overflow: 'hidden', backgroundColor: '#09090B' }}>
      <iframe
        ref={ref}
        title="Inkspire 3D merch studio"
        srcDoc={STUDIO_SRC}
        sandbox="allow-scripts"
        onLoad={() => ref.current?.contentWindow?.postMessage({ inkspireLang: lang }, '*')}
        style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </View>
  );
}
