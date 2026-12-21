# Ninora'nın Kütüphanesi

Android için Expo / React Native başlangıç projesi.

## Özellikler
- Baby pink kütüphane arayüzü
- Kitap oluşturma ve kitap kapağı önizlemesi
- Kitapları yerel cihazda saklama (AsyncStorage)
- Sayfa ekleme, önceki/sonraki sayfa
- Otomatik kayıt
- Kitap arama ve silme

## Çalıştırma
1. Bilgisayarda Node.js LTS kurun.
2. Bu klasörde terminal açın.
3. `npm install`
4. `npx expo start`
5. Android telefonda Expo Go ile QR kodu okutun.

APK almak için EAS Build kullanılabilir:
`npx eas-cli build:configure`
`npx eas-cli build --platform android --profile preview`

Not: Bu ilk çalışan prototiptir. Veriler uygulamanın kurulu olduğu cihazda saklanır. Uygulama verilerini temizlemek veya uygulamayı kaldırmak yerel kitapları silebilir; düzenli dışa aktarma/yedekleme özelliği sonraki sürüme eklenebilir.
