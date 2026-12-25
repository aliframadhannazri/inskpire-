import { Body, Heading, Screen, Title } from '@/components/ui';
import { useLang } from '@/lib/i18n';

// PLACEHOLDER wording: have the editorial team review before launch.
export default function Guidelines() {
  const { t } = useLang();
  return (
    <Screen>
      <Title>{t('Submission guidelines', 'Garis panduan penghantaran')}</Title>
      <Body>
        {t(
          'SIRAT features real voices from our readers. We welcome personal stories, reflections and ideas that fit the current theme.',
          'SIRAT memaparkan suara sebenar pembaca kami. Kami mengalu-alukan kisah peribadi, renungan dan idea yang sesuai dengan tema semasa.',
        )}
      </Body>
      <Heading>{t('What we look for', 'Apa yang kami cari')}</Heading>
      <Body>
        {t(
          '• Honest, personal writing in your own words\n• A clear connection to the theme\n• Respect for the people in your story',
          '• Penulisan yang jujur dan peribadi, dalam kata-kata anda sendiri\n• Kaitan yang jelas dengan tema\n• Hormat kepada insan dalam kisah anda',
        )}
      </Body>
      <Heading>{t("What we can't publish", 'Apa yang tidak dapat kami terbitkan')}</Heading>
      <Body>
        {t(
          '• Hate speech, harassment or bullying\n• Naming or showing private people without their consent\n• Copied or AI-generated work presented as your own\n• Explicit content, or anything that breaks Malaysian law',
          '• Ucapan kebencian, gangguan atau buli\n• Menamakan atau memaparkan individu tanpa persetujuan mereka\n• Karya tiruan atau hasil AI yang didakwa sebagai karya sendiri\n• Kandungan eksplisit, atau apa-apa yang melanggar undang-undang Malaysia',
        )}
      </Body>
      <Heading>{t('Sensitive topics', 'Topik sensitif')}</Heading>
      <Body>
        {t(
          'You may write about difficult experiences. If your story touches on topics like grief, health or abuse, our editors may contact you before publishing to make sure you are comfortable.',
          'Anda boleh menulis tentang pengalaman yang sukar. Jika kisah anda menyentuh topik seperti kehilangan, kesihatan atau penderaan, editor kami mungkin menghubungi anda sebelum diterbitkan untuk memastikan anda selesa.',
        )}
      </Body>
      <Heading>{t('Privacy', 'Privasi')}</Heading>
      <Body>
        {t(
          'Your email and phone number are only used to contact you about your story and are never printed. You choose how you are credited: full name, pen name or anonymous.',
          'E-mel dan nombor telefon anda hanya digunakan untuk menghubungi anda tentang kisah anda dan tidak akan dicetak. Anda pilih cara dikreditkan: nama penuh, nama pena atau tanpa nama.',
        )}
      </Body>
      <Heading>{t('Review and selection', 'Semakan dan pemilihan')}</Heading>
      <Body>
        {t(
          'Every submission is read by the SIRAT editorial team. You can follow its status in the app. Selected stories may be lightly edited for length and clarity. You can withdraw your story any time before it is selected.',
          'Setiap kiriman dibaca oleh pasukan editorial SIRAT. Anda boleh mengikuti statusnya dalam aplikasi. Kisah terpilih mungkin disunting sedikit dari segi panjang dan kejelasan. Anda boleh menarik balik kisah anda bila-bila masa sebelum ia dipilih.',
        )}
      </Body>
    </Screen>
  );
}
