import { useEffect, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useLang } from '@/lib/i18n';
import { STUDIO_HTML } from '@/lib/studioHtml';

/** Rotatable 3D merch (same models as the website), shown in a sandboxed frame. */
export function Merch3D() {
  const { lang } = useLang();
  const { width } = useWindowDimensions();
  const ref = useRef<HTMLIFrameElement>(null);
  const narrow = width < 680;
  const inner = Math.min(width, 960) - 48;
  const height = narrow ? inner + 260 : Math.min(560, inner * 0.56);

  useEffect(() => {
    ref.current?.contentWindow?.postMessage({ inkspireLang: lang }, '*');
  }, [lang]);

  return (
    <View style={{ height, borderRadius: 18, overflow: 'hidden', backgroundColor: '#2a0b1d' }}>
      <iframe
        ref={ref}
        title="Inkspire 3D merch studio"
        srcDoc={STUDIO_HTML}
        sandbox="allow-scripts"
        onLoad={() => ref.current?.contentWindow?.postMessage({ inkspireLang: lang }, '*')}
        style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </View>
  );
}
