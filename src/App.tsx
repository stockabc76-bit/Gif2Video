/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileVideo, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  FileImage,
  ArrowRight,
  ExternalLink,
  X,
  Globe,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

type ConversionStatus = 'idle' | 'loading' | 'converting' | 'completed' | 'error';
type Language = 'ko' | 'en' | 'ja' | 'zh' | 'fr' | 'de';

const TRANSLATIONS = {
  ko: {
    howItWorks: "작동 원리",
    privacy: "개인정보 보호",
    title1: "GIF를 MP4로",
    title2: "가장 쉽고 빠르게",
    subtitle: "이제 기다림 없이 즉시 변환하세요. 고성능 서버 엔진으로 1초 만에 완료됩니다.",
    dropzoneTitle: "GIF 파일을 선택하거나 드래그하세요",
    dropzoneSub: "여기에 파일을 놓으면 즉시 변환 준비가 완료됩니다",
    errorTitle: "변환에 실패했습니다",
    retry: "다시 시도하기",
    mp4Preview: "MP4 미리보기",
    originalGif: "원본 GIF",
    startConvert: "변환 시작하기",
    converting: "변환 중...",
    completed: "변환이 완료되었습니다!",
    download: "다운로드",
    reset: "다시하기",
    freeTitle: "100% 무료",
    freeDesc: "어떠한 비용이나 가입 없이 무제한으로 GIF를 MP4로 변환할 수 있습니다.",
    securityTitle: "보안 및 자동 삭제",
    securityDesc: "안전한 HTTPS 연결을 통해 파일을 업로드하며, 모든 파일은 몇 시간 후 서버에서 자동으로 영구 삭제됩니다.",
    qualityTitle: "고화질 MP4",
    qualityDesc: "최신 코덱을 사용하여 용량은 줄이고 화질은 최대한 유지하며 변환합니다.",
    close: "닫기",
    onlyGif: "GIF 파일만 업로드 가능합니다.",
    serverError: "서버 변환 실패",
    genericError: "변환 중 오류가 발생했습니다. 파일 형식이 올바른지 확인하거나 잠시 후 다시 시도해 주세요.",
    howStep1: "사용자가 GIF 파일을 업로드하면, 서버의 고성능 FFmpeg 엔진이 파일을 분석합니다.",
    howStep2Title: "H.264(AVC) 코덱 최적화 인코딩",
    howStep2Desc: "전 세계 모든 기기와 브라우저에서 100% 재생되는 H.264 코덱을 사용합니다. 원본 대비 용량을 최대 90%까지 줄이면서도 고화질을 유지합니다.",
    howStep3: "변환이 완료되면 즉시 다운로드 링크가 생성되며, 서버의 원본 파일은 보안 정책에 따라 자동 파기됩니다.",
    privacyMain: "저희 GIF MP4 변환기는 모든 웹 브라우저에서 작동합니다. 또한, 안전한 HTTPS 연결을 통해 파일을 업로드하고 몇 시간 후 자동으로 삭제합니다.",
    privacyItem1: "Chrome, Safari, Edge, Firefox 등 모든 최신 브라우저를 지원합니다.",
    privacyItem2: "모든 데이터 전송은 SSL(HTTPS) 암호화로 보호됩니다.",
    privacyItem3: "업로드된 원본 및 변환된 파일은 서버에 장기 보관되지 않으며, 일정 시간 후 시스템에 의해 자동 파기됩니다.",
    privacyItem4: "사용자의 동의 없이 어떠한 데이터도 외부로 유출되지 않습니다.",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "이용 약관 (Terms)",
    privacyTitle: "개인정보 보호 정책 (Privacy)",
    termsPreamble: "Gif2Video(\"당사\", \"저희\")가 Gif2Video에서 귀하에게 서비스를 제공하는 조건 및 규칙을 설명합니다.",
    termsList: [
      "본 서비스 이용에 따른 모든 책임은 사용자에게 있습니다.",
      "모든 처리는 안전한 HTTPS 연결을 통해 파일을 업로드하고 몇 시간 후 자동으로 삭제됩니다. 모든 데이터 전송은 SSL(HTTPS) 암호화로 보호됩니다. 업로드된 원본 및 변환된 파일은 서버에서 일정 시간 후 시스템에 의해 자동 파기됩니다. 아래 개인정보 보호 정책을 참조하십시오.",
      "본 서비스는 개인적 목적이든 상업적 목적이든 어떤 용도로든 사용하실 수 있습니다.",
      "당사는 언제든지 Gif2Video의 모든 서비스를 변경하거나 중단할 권리를 보유합니다.",
      "Gif2Video는 사전 통지 없이 본 조건을 변경할 권리를 보유합니다.",
      "본 서비스는 어떠한 보증도 제공하지 않습니다."
    ],
    privacyList: [
      "모든 처리는 안전한 HTTPS 연결을 통해 파일을 업로드하고 몇 시간 후 자동으로 삭제됩니다. 모든 데이터 전송은 SSL(HTTPS) 암호화로 보호됩니다. 업로드된 원본 및 변환된 파일은 서버에서 일정 시간 후 시스템에 의해 자동 파기됩니다.",
      "본 서비스는 귀하가 이 서비스를 이용하여 처리하는 어떠한 파일도 서비스 이용 목적 이외의 목적으로 저장하지 않으며 시스템에 의해 자동 파기됩니다.",
      "Google은 이 사이트의 광고 개인화 및 측정 목적으로 데이터를 수집하고 쿠키를 사용합니다. Google의 데이터 수집 및 사용 방식에 대해 자세히 알아보세요. Google 계정 설정에서 언제든지 광고 개인화를 해제할 수 있습니다. 또한 통계 목적으로 쿠키를 사용합니다. 이 사이트를 이용함으로써 귀하는 당사의 쿠키 사용에 동의하는 것입니다."
    ]
  },
  en: {
    howItWorks: "How it works",
    privacy: "Privacy",
    title1: "Convert GIF to MP4",
    title2: "Easiest & Fastest",
    subtitle: "Convert instantly without waiting. Completed in seconds with high-performance server engine.",
    dropzoneTitle: "Select or drag GIF file",
    dropzoneSub: "Drop files here to prepare for instant conversion",
    errorTitle: "Conversion Failed",
    retry: "Try Again",
    mp4Preview: "MP4 Preview",
    originalGif: "Original GIF",
    startConvert: "Start Conversion",
    converting: "Converting...",
    completed: "Conversion Completed!",
    download: "Download",
    reset: "Reset",
    freeTitle: "100% Free",
    freeDesc: "Convert unlimited GIFs to MP4 without any cost or registration.",
    securityTitle: "Security & Auto-delete",
    securityDesc: "Files are uploaded via secure HTTPS and automatically deleted from our server after a few hours.",
    qualityTitle: "High Quality MP4",
    qualityDesc: "Uses latest codecs to reduce file size while maintaining maximum quality.",
    close: "Close",
    onlyGif: "Only GIF files are allowed.",
    serverError: "Server conversion failed",
    genericError: "An error occurred during conversion. Please check the file format or try again later.",
    howStep1: "When you upload a GIF, our high-performance FFmpeg engine analyzes the file.",
    howStep2Title: "H.264(AVC) Optimized Encoding",
    howStep2Desc: "We use H.264 codec which plays 100% on all devices and browsers worldwide. Reduces size by up to 90% while keeping high quality.",
    howStep3: "Once converted, a download link is generated immediately, and original files are destroyed per security policy.",
    privacyMain: "Our GIF to MP4 converter works in all web browsers. We upload files via secure HTTPS and delete them automatically after a few hours.",
    privacyItem1: "Supports all modern browsers including Chrome, Safari, Edge, and Firefox.",
    privacyItem2: "All data transfers are protected by SSL(HTTPS) encryption.",
    privacyItem3: "Uploaded and converted files are not stored long-term and are auto-deleted by the system.",
    privacyItem4: "No data is leaked to third parties without user consent.",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    termsPreamble: "Gif2Video (\"Company\", \"We\") provides services to you at Gif2Video under these terms and rules.",
    termsList: [
      "The user is solely responsible for using this service.",
      "All processing involves uploading files via secure HTTPS and automatic deletion after a few hours. All data transfers are protected by SSL(HTTPS) encryption. Uploaded originals and converted files are automatically destroyed by the system after a certain period. Please refer to the Privacy Policy below.",
      "This service can be used for any purpose, whether personal or commercial.",
      "We reserve the right to change or discontinue any service of Gif2Video at any time.",
      "Gif2Video reserves the right to change these terms without prior notice.",
      "This service provides no warranties of any kind."
    ],
    privacyList: [
      "All processing involves uploading files via secure HTTPS and automatic deletion after a few hours. All data transfers are protected by SSL(HTTPS) encryption. Uploaded originals and converted files are automatically destroyed by the system after a certain period.",
      "This service does not store any files you process using this service for purposes other than the purpose of using the service, and they are automatically destroyed by the system.",
      "Google collects data and uses cookies for ad personalization and measurement purposes on this site. Learn more about how Google collects and uses data. You can turn off ad personalization at any time in your Google Account settings. We also use cookies for statistical purposes. By using this site, you agree to our use of cookies."
    ]
  },
  ja: {
    howItWorks: "仕組み",
    privacy: "プライバシー",
    title1: "GIFをMP4に変換",
    title2: "最も簡単で迅速",
    subtitle: "待たずに即座に変換。高性能サーバーエンジンで数秒で完了します。",
    dropzoneTitle: "GIFファイルを選択またはドラッグ",
    dropzoneSub: "ここにファイルをド롭すると、すぐに変換の準備が整います",
    errorTitle: "変換に失敗しました",
    retry: "再試行",
    mp4Preview: "MP4プレビュー",
    originalGif: "元のGIF",
    startConvert: "変換を開始",
    converting: "変換中...",
    completed: "変換が完了しました！",
    download: "ダウンロード",
    reset: "やり直し",
    freeTitle: "100% 無料",
    freeDesc: "費用や登録なしで、無制限にGIFをMP4に変換できます。",
    securityTitle: "セキュリティと自動削除",
    securityDesc: "安全なHTTPS接続でアップロードされ、すべてのファイルは数時間後に自動的に削除されます。",
    qualityTitle: "高品質 MP4",
    qualityDesc: "最新のコーデックを使用して、画質を維持しながらファイルサイズを削減します。",
    close: "閉じる",
    onlyGif: "GIFファイルのみアップロード可能です。",
    serverError: "サーバー変換失敗",
    genericError: "変換中にエラーが発生しました。ファイル形式を確認するか、後でもう一度お試しください。",
    howStep1: "GIFをアップロードすると、高性能FFmpegエンジンがファイルを分析します。",
    howStep2Title: "H.264(AVC) 最適化エンコーディング",
    howStep2Desc: "世界中のすべてのデバイスとブラウザで100%再生されるH.264コーデックを使用します。高画질を維持しながらサイズを最大90%削減します。",
    howStep3: "変換後、すぐにダウンロードリンクが生成され、元のファイルはセキュリティポリシーに従って破棄されます。",
    privacyMain: "当サービスはすべてのブラウザで動作します。HTTPSでアップロードし、数時間後に自動削除します。",
    privacyItem1: "Chrome, Safari, Edge, Firefoxなど最新ブラウザをサポート。",
    privacyItem2: "すべての転送はSSL(HTTPS)で暗号化保護されます。",
    privacyItem3: "ファイルは長期保管されず、一定時間後に自動破棄されます。",
    privacyItem4: "同意なしに外部へデータが流出することはありません。",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "利用規約",
    privacyTitle: "プライバシーポリシー",
    termsPreamble: "Gif2Video（「当社」、「私たち」）がGif2Videoで提供するサービスの条件と規則を説明하는 것입니다。",
    termsList: [
      "本サービスの利用に伴うすべての責任は利用者にあります。",
      "すべての処理は安全なHTTPS接続を通じてファイルをアップロードし、数時間後に自動的に削除されます。すべてのデータ転送はSSL（HTTPS）暗号化によって保護されます。アップロードされたオリジナルおよび変換されたファイルは、一定時間後にシステムによって自動的に破棄されます。以下のプライバシーポリシーを参照してください。",
      "本サービスは、個人目的でも商業目的でも、いかなる目的でも使用できます。",
      "当社は、いつでもGif2Videoのすべてのサービスを変更または中止する権利を留保します。",
      "Gif2Videoは、事前の通知なしに本条件を変更する権利を留保します。",
      "本サービスはいかなる保証も提供しません。"
    ],
    privacyList: [
      "すべての処理は安全なHTTPS接続を通じてファイルをアップロードし、数時間後に自動的に削除されます。すべてのデータ転送はSSL（HTTPS）暗号化によって保護されます。アップロードされたオリジナルおよび変換されたファイルは、一定時間後にシステムによって自動的に破棄されます。",
      "本サービスは、本サービスを利用して処理するいかなるファイルも、サービス利用目的以外の目的で保存せず、システムによって自動的に破棄されます。",
      "Googleは、このサイトでの広告のパーソナライズおよび測定の目的でデータを収集し、クッキーを使用します。Googleのデータの収集および使用方法の詳細については、こちらをご覧ください。Googleアカウントの設定でいつでも広告のパーソナライズをオフにできます。また、統計目的でクッキーを使用します。このサイトを利用することにより、当社のクッキーの使用に同意したことになります。"
    ]
  },
  zh: {
    howItWorks: "工作原理",
    privacy: "隐私政策",
    title1: "GIF 转 MP4",
    title2: "最简单快捷",
    subtitle: "无需等待，即刻转换。高性能服务器引擎，秒级完成。",
    dropzoneTitle: "选择或拖拽 GIF 文件",
    dropzoneSub: "将文件拖放到此处即可准备转换",
    errorTitle: "转换失败",
    retry: "重试",
    mp4Preview: "MP4 预览",
    originalGif: "原始 GIF",
    startConvert: "开始转换",
    converting: "转换中...",
    completed: "转换完成！",
    download: "下载",
    reset: "重置",
    freeTitle: "100% 免费",
    freeDesc: "无需任何费用或注册，即可无限次将 GIF 转换为 MP4。",
    securityTitle: "安全与自动删除",
    securityDesc: "通过安全的 HTTPS 连接上传，所有文件将在几小时后自动永久删除。",
    qualityTitle: "高质量 MP4",
    qualityDesc: "使用最新编码器，在保持最高画质的同时减小文件体积。",
    close: "关闭",
    onlyGif: "仅支持上传 GIF 文件。",
    serverError: "服务器转换失败",
    genericError: "转换过程中出现错误。请检查文件格式或稍后重试。",
    howStep1: "上传 GIF 后，我们的高性能 FFmpeg 引擎将分析该文件。",
    howStep2Title: "H.264(AVC) 优化编码",
    howStep2Desc: "我们使用全球所有设备和浏览器都支持的 H.264 编码。在保持高质量的同时，体积最多可减少 90%。",
    howStep3: "转换完成后立即生成下载链接，原始文件将根据安全政策销毁。",
    privacyMain: "我们的转换器支持所有浏览器。通过 HTTPS 加密上传，并在几小时后自动删除。",
    privacyItem1: "支持 Chrome, Safari, Edge, Firefox 等所有现代浏览器。",
    privacyItem2: "所有数据传输均受 SSL(HTTPS) 加密保护。",
    privacyItem3: "上传和转换的文件不会长期存储，系统会自动定期清理。",
    privacyItem4: "未经用户同意，不会向第三方泄露任何数据。",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "服务条款",
    privacyTitle: "隐私政策",
    termsPreamble: "Gif2Video（“公司”、“我们”）在 Gif2Video 向您提供服务的条件和规则。",
    termsList: [
      "用户对使用本服务承担全部责任。",
      "所有处理均通过安全的 HTTPS 连接上传文件，并在几小时后自动删除。所有数据传输均受 SSL(HTTPS) 加密保护。上传的原件和转换后的文件将在一定时间后由系统自动销毁。请参阅下面的隐私政策。",
      "本服务可用于任何目的，无论是个人还是商业用途。",
      "我们保留随时更改或中止 Gif2Video 任何服务的权利。",
      "Gif2Video 保留未经事先通知更改这些条款的权利。",
      "本服务不提供任何形式的保证。"
    ],
    privacyList: [
      "所有处理均通过安全的 HTTPS 连接上传文件，并在几小时后自动删除。所有数据传输均受 SSL(HTTPS) 加密保护。上传的原件和转换后的文件将在一定时间后由系统自动销毁。",
      "本服务不会将您使用本服务处理的任何文件用于使用服务目的以外的目的，并由系统自动销毁。",
      "Google 在此网站上收集数据并使用 Cookie 以进行广告个性化和衡量。详细了解 Google 如何收集和使用数据。您可以随时在 Google 帐号设置中关闭广告个性化。我们还出于统计目的使用 Cookie。通过使用此网站，即表示您同意我们使用 Cookie。"
    ]
  },
  fr: {
    howItWorks: "Comment ça marche",
    privacy: "Confidentialité",
    title1: "Convertir GIF en MP4",
    title2: "Le plus simple et rapide",
    subtitle: "Convertissez instantanément sans attendre. Terminé en quelques secondes grâce à notre moteur serveur haute performance.",
    dropzoneTitle: "Sélectionnez ou faites glisser un GIF",
    dropzoneSub: "Déposez les fichiers ici pour préparer la conversion",
    errorTitle: "Échec de la conversion",
    retry: "Réessayer",
    mp4Preview: "Aperçu MP4",
    originalGif: "GIF Original",
    startConvert: "Démarrer la conversion",
    converting: "Conversion...",
    completed: "Conversion terminée !",
    download: "Télécharger",
    reset: "Réinitialiser",
    freeTitle: "100% Gratuit",
    freeDesc: "Convertissez des GIFs en MP4 de manière illimitée, sans frais ni inscription.",
    securityTitle: "Sécurité & Suppression auto",
    securityDesc: "Les fichiers sont téléchargés via HTTPS sécurisé et supprimés automatiquement après quelques heures.",
    qualityTitle: "MP4 Haute Qualité",
    qualityDesc: "Utilise les derniers codecs pour réduire la taille tout en conservant une qualité maximale.",
    close: "Fermer",
    onlyGif: "Seuls les fichiers GIF sont autorisés.",
    serverError: "Échec de la conversion serveur",
    genericError: "Une erreur est survenue lors de la conversion. Veuillez vérifier le format ou réessayer plus tard.",
    howStep1: "Lorsque vous téléchargez un GIF, notre moteur FFmpeg analyse le fichier.",
    howStep2Title: "Encodage optimisé H.264(AVC)",
    howStep2Desc: "Nous utilisons le codec H.264 compatible avec tous les appareils. Réduit la taille jusqu'à 90% avec une haute qualité.",
    howStep3: "Une fois converti, le lien est généré et les fichiers originaux sont détruits selon notre politique de sécurité.",
    privacyMain: "Notre convertisseur fonctionne sur tous les navigateurs. Téléchargement via HTTPS et suppression automatique après quelques heures.",
    privacyItem1: "Supporte Chrome, Safari, Edge, Firefox et autres navigateurs modernes.",
    privacyItem2: "Tous les transferts sont protégés par cryptage SSL(HTTPS).",
    privacyItem3: "Les fichiers ne sont pas stockés à long terme et sont supprimés par le système.",
    privacyItem4: "Aucune donnée n'est divulguée à des tiers sans consentement.",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "Conditions d'utilisation",
    privacyTitle: "Politique de confidentialité",
    termsPreamble: "Gif2Video (\"Société\", \"Nous\") vous fournit des services sur Gif2Video selon les conditions et les règles suivantes.",
    termsList: [
      "L'utilisateur est seul responsable de l'utilisation de ce service.",
      "Tous les traitements impliquent le téléchargement de fichiers via HTTPS sécurisé et une suppression automatique après quelques heures. Tous les transferts sont protégés par cryptage SSL(HTTPS). Les originaux téléchargés et les fichiers convertis sont automatiquement détruits par le système après une certaine période. Veuillez vous référer à la politique de confidentialité ci-dessous.",
      "Ce service peut être utilisé à n'importe quelle fin, qu'elle soit personnelle ou commerciale.",
      "Nous nous réservons le droit de modifier ou d'interrompre tout service de Gif2Video à tout moment.",
      "Gif2Video se réserve le droit de modifier ces conditions sans préavis.",
      "Ce service ne fournit aucune garantie d'aucune sorte."
    ],
    privacyList: [
      "Tous les traitements impliquent le téléchargement de fichiers via HTTPS sécurisé et une suppression automatique après quelques heures. Tous les transferts sont protégés par cryptage SSL(HTTPS). Les originaux téléchargés et les fichiers convertis sont automatiquement détruits par le système après une certaine période.",
      "Ce service ne stocke aucun fichier que vous traitez à l'aide de ce service à des fins autres que l'utilisation du service, et ils sont automatiquement détruits par le système.",
      "Google collecte des données et utilise des cookies à des fins de personnalisation et de mesure des publicités sur ce site. En savoir plus sur la manière dont Google collecte et utilise les données. Vous pouvez désactiver la personnalisation des publicités à tout moment dans les paramètres de votre compte Google. Nous utilisons également des cookies à des fins statistiques. En utilisant ce site, vous acceptez notre utilisation des cookies."
    ]
  },
  de: {
    howItWorks: "Wie es funktioniert",
    privacy: "Datenschutz",
    title1: "GIF in MP4 umwandeln",
    title2: "Einfach & Schnell",
    subtitle: "Sofort konvertieren ohne Wartezeit. In Sekunden fertig dank Hochleistungs-Server-Engine.",
    dropzoneTitle: "GIF auswählen oder herziehen",
    dropzoneSub: "Dateien hier ablegen für sofortige Konvertierung",
    errorTitle: "Konvertierung fehlgeschlagen",
    retry: "Nochmal versuchen",
    mp4Preview: "MP4 Vorschau",
    originalGif: "Original GIF",
    startConvert: "Konvertierung starten",
    converting: "Konvertierung...",
    completed: "Konvertierung abgeschlossen!",
    download: "Herunterladen",
    reset: "Zurücksetzen",
    freeTitle: "100% Kostenlos",
    freeDesc: "Unbegrenzt GIFs in MP4 umwandeln, ohne Kosten oder Registrierung.",
    securityTitle: "Sicherheit & Löschung",
    securityDesc: "Upload über sicheres HTTPS, Dateien werden nach wenigen Stunden automatisch gelöscht.",
    qualityTitle: "Hochwertiges MP4",
    qualityDesc: "Nutzt modernste Codecs für kleine Dateigrößen bei maximaler Qualität.",
    close: "Schließen",
    onlyGif: "Nur GIF-Dateien sind erlaubt.",
    serverError: "Server-Konvertierung fehlgeschlagen",
    genericError: "Ein Fehler ist aufgetreten. Bitte Dateiformat prüfen oder später versuchen.",
    howStep1: "Beim Upload analysiert unsere FFmpeg-Engine die GIF-Datei.",
    howStep2Title: "H.264(AVC) Optimierte Kodierung",
    howStep2Desc: "Wir nutzen den H.264-Codec für 100% Kompatibilität. Reduziert Größe um bis zu 90% bei hoher Qualität.",
    howStep3: "Nach der Umwandlung wird der Link generiert und Originale gemäß Richtlinie gelöscht.",
    privacyMain: "Unser Konverter läuft in allen Browsern. Upload per HTTPS und automatische Löschung nach wenigen Stunden.",
    privacyItem1: "Unterstützt Chrome, Safari, Edge, Firefox und mehr.",
    privacyItem2: "Alle Übertragungen sind SSL(HTTPS) verschlüsselt.",
    privacyItem3: "Dateien werden nicht dauerhaft gespeichert und automatisch gelöscht.",
    privacyItem4: "Keine Datenweitergabe an Dritte ohne Zustimmung.",
    termsAndPrivacy: "Terms and Privacy",
    termsTitle: "Nutzungsbedingungen",
    privacyTitle: "Datenschutzerklärung",
    termsPreamble: "Gif2Video („Unternehmen“, „Wir“) bietet Ihnen Dienste bei Gif2Video unter den folgenden Bedingungen und Regeln an.",
    termsList: [
      "Der Benutzer ist allein für die Nutzung dieses Dienstes verantwortlich.",
      "Alle Verarbeitungen beinhalten das Hochladen von Dateien über sicheres HTTPS und die automatische Löschung nach wenigen Stunden. Alle Datenübertragungen sind durch SSL(HTTPS)-Verschlüsselung geschützt. Hochgeladene Originale und konvertierte Dateien werden nach einem bestimmten Zeitraum automatisch vom System vernichtet. Bitte beachten Sie die unten stehende Datenschutzerklärung.",
      "Dieser Dienst kann für jeden Zweck genutzt werden, ob privat oder gewerblich.",
      "Wir behalten uns das Recht vor, jeden Dienst von Gif2Video jederzeit zu ändern oder einzustellen.",
      "Gif2Video behält sich das Recht vor, diese Bedingungen ohne vorherige Ankündigung zu ändern.",
      "Dieser Dienst bietet keinerlei Garantien."
    ],
    privacyList: [
      "Alle Verarbeitungen beinhalten das Hochladen von Dateien über sicheres HTTPS und die automatische Löschung nach wenigen Stunden. Alle Datenübertragungen sind durch SSL(HTTPS)-Verschlüsselung geschützt. Hochgeladene Originale und konvertierte Dateien werden nach einem bestimmten Zeitraum automatisch vom System vernichtet.",
      "Dieser Dienst speichert keine Dateien, die Sie mit diesem Dienst verarbeiten, für andere Zwecke als den Zweck der Nutzung des Dienstes, und sie werden automatisch vom System vernichtet.",
      "Google sammelt Daten und verwendet Cookies für Zwecke der Anzeigenpersonalisierung und -messung auf dieser Website. Erfahren Sie mehr darüber, wie Google Daten sammelt und verwendet. Sie können die Anzeigenpersonalisierung jederzeit in Ihren Google-Kontoeinstellungen deaktivieren. Wir verwenden Cookies auch für statistische Zwecke. Durch die Nutzung dieser Website stimmen Sie unserer Verwendung von Cookies zu."
    ]
  }
};

const LANGUAGES = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' }
];

export default function App() {
  const [language, setLanguage] = useState<Language>('ko');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [status, setStatus] = useState<ConversionStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [gifFile, setGifFile] = useState<File | null>(null);
  const [gifPreview, setGifPreview] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[language];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'image/gif') {
      processFile(file);
    } else if (file) {
      setErrorMessage(t.onlyGif);
      setStatus('error');
    }
  };

  const processFile = (file: File) => {
    setGifFile(file);
    setGifPreview(URL.createObjectURL(file));
    setVideoUrl(null);
    setStatus('idle');
    setErrorMessage(null);
    setProgress(0);
  };

  const convertGifToMp4 = async () => {
    if (!gifFile) return;

    try {
      setStatus('converting');
      setProgress(10);

      const formData = new FormData();
      formData.append('gif', gifFile);

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(t.serverError);
      }

      setProgress(90);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      setVideoUrl(url);
      setProgress(100);
      setStatus('completed');
    } catch (err) {
      console.error('Conversion error:', err);
      setErrorMessage(t.genericError);
      setStatus('error');
    }
  };

  const reset = () => {
    if (gifPreview) URL.revokeObjectURL(gifPreview);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setGifFile(null);
    setGifPreview(null);
    setVideoUrl(null);
    setStatus('idle');
    setProgress(0);
    setErrorMessage(null);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const Modal = ({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-8 border-b border-black/5 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-8 max-h-[60vh] overflow-y-auto text-black/70 leading-relaxed">
          {children}
        </div>
        <div className="p-6 bg-black/5 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-black text-white rounded-xl font-bold hover:bg-black/80 transition-all"
          >
            {t.close}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-orange-100">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
              <FileVideo size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">Gif2Video</span>
          </div>
          <div className="flex items-center gap-4 sm:gap-8">
            <nav className="hidden sm:flex gap-6 text-sm font-medium text-black/60">
              <button onClick={() => setActiveModal('how-it-works')} className="hover:text-orange-500 transition-colors">{t.howItWorks}</button>
              <button onClick={() => setActiveModal('privacy')} className="hover:text-orange-500 transition-colors">{t.privacy}</button>
            </nav>
            
            {/* Language Selector */}
            <div className="relative">
              <button 
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-black/5 hover:bg-black/10 rounded-full text-sm font-bold transition-colors"
              >
                <Globe size={16} />
                <span className="hidden xs:inline">{LANGUAGES.find(l => l.code === language)?.label}</span>
                <ChevronDown size={14} className={cn("transition-transform", isLangOpen && "rotate-180")} />
              </button>
              
              <AnimatePresence>
                {isLangOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsLangOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-32 bg-white rounded-2xl shadow-xl border border-black/5 z-50 overflow-hidden py-2"
                    >
                      {LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setLanguage(lang.code as Language);
                            setIsLangOpen(false);
                          }}
                          className={cn(
                            "w-full px-4 py-2 text-left text-sm font-medium transition-colors hover:bg-orange-50",
                            language === lang.code ? "text-orange-500 bg-orange-50/50" : "text-black/60"
                          )}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {activeModal === 'how-it-works' && (
          <Modal title={t.howItWorks} onClose={() => setActiveModal(null)}>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
                <p>{t.howStep1}</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
                <div>
                  <p className="font-bold text-black mb-1">{t.howStep2Title}</p>
                  <p className="text-sm">{t.howStep2Desc}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
                <p>{t.howStep3}</p>
              </div>
            </div>
          </Modal>
        )}

        {activeModal === 'privacy' && (
          <Modal title={t.privacy} onClose={() => setActiveModal(null)}>
            <div className="space-y-4">
              <p className="font-bold text-black leading-relaxed">
                {t.privacyMain}
              </p>
              <div className="h-px bg-black/5 my-4" />
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li>{t.privacyItem1}</li>
                <li>{t.privacyItem2}</li>
                <li>{t.privacyItem3}</li>
                <li>{t.privacyItem4}</li>
              </ul>
            </div>
          </Modal>
        )}

        {activeModal === 'terms-and-privacy' && (
          <Modal title={t.termsAndPrivacy} onClose={() => setActiveModal(null)}>
            <div className="space-y-8">
              <p className="font-medium text-black leading-relaxed">
                {t.termsPreamble}
              </p>

              <section className="space-y-4">
                <h3 className="text-lg font-bold text-black flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
                  {t.termsTitle}
                </h3>
                <div className="space-y-3">
                  {t.termsList.map((item, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <span className="font-bold text-orange-500 flex-shrink-0">{i + 1}.</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-lg font-bold text-black flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
                  {t.privacyTitle}
                </h3>
                <div className="space-y-3">
                  {t.privacyList.map((item, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <span className="font-bold text-orange-500 flex-shrink-0">{i + 7}.</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-6 py-12 sm:py-20">
        {/* Hero Section */}
        <div className="text-center mb-10 sm:mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-[1.1]"
          >
            {t.title1} <br />
            <span className="text-orange-500">{t.title2}</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-black/50 max-w-xl mx-auto"
          >
            {t.subtitle}
          </motion.p>
        </div>

        {/* Main Tool Area */}
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-black/5 p-8 sm:p-12">
          <AnimatePresence mode="wait">
            {status === 'error' && (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 gap-6 text-center max-w-md mx-auto"
              >
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
                  <AlertCircle size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">{t.errorTitle}</h3>
                  <div className="text-sm text-black/50 bg-black/5 p-4 rounded-2xl border border-black/5 text-left font-mono whitespace-pre-wrap mb-4">
                    {errorMessage}
                  </div>
                </div>
                
                <button 
                  onClick={reset}
                  className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 active:scale-95"
                >
                  {t.retry}
                </button>
              </motion.div>
            )}

            {status !== 'converting' && status !== 'completed' && status !== 'error' && !gifFile && (
              <motion.div 
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="group"
              >
                <div 
                  onClick={triggerFileInput}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file && file.type === 'image/gif') processFile(file);
                  }}
                  className="border-2 border-dashed border-orange-200 bg-orange-50/40 rounded-3xl py-12 sm:py-24 flex flex-col items-center justify-center gap-6 cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition-all duration-300 group/dropzone"
                >
                  <div className="w-24 h-24 bg-white text-orange-500 rounded-3xl flex items-center justify-center shadow-sm group-hover/dropzone:scale-110 group-hover/dropzone:rotate-3 transition-transform duration-500">
                    <Upload size={40} />
                  </div>
                  <div className="text-center px-6">
                    <p className="text-2xl font-bold mb-2 text-gray-900">{t.dropzoneTitle}</p>
                    <p className="text-sm text-orange-600/60 font-medium">{t.dropzoneSub}</p>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/gif" 
                    className="hidden" 
                  />
                </div>
              </motion.div>
            )}

            {gifFile && (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  {/* Left: Preview */}
                  <div className="relative aspect-square bg-black/5 rounded-2xl overflow-hidden flex items-center justify-center group">
                    {status === 'completed' && videoUrl ? (
                      <video 
                        src={videoUrl} 
                        autoPlay 
                        loop 
                        muted 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img 
                        src={gifPreview!} 
                        alt="Preview" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    
                    <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
                      {status === 'completed' ? t.mp4Preview : t.originalGif}
                    </div>
                  </div>

                  {/* Right: Controls */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileImage size={24} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold truncate">{gifFile.name}</p>
                        <p className="text-sm text-black/40">{(gifFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>

                    {status === 'idle' && (
                      <button 
                        onClick={convertGifToMp4}
                        className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                      >
                        {t.startConvert} <ArrowRight size={20} />
                      </button>
                    )}

                    {status === 'converting' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <p className="text-sm font-bold">{t.converting}</p>
                          <p className="text-2xl font-black text-orange-500">{progress}%</p>
                        </div>
                        <div className="h-3 bg-black/5 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-orange-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {status === 'completed' && (
                      <div className="space-y-4">
                        <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-3 text-green-700">
                          <CheckCircle2 size={20} />
                          <span className="font-bold">{t.completed}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <a 
                            href={videoUrl!} 
                            download={`${gifFile.name.split('.')[0]}.mp4`}
                            className="flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl font-bold hover:bg-black/80 transition-all active:scale-[0.98]"
                          >
                            <Download size={18} /> {t.download}
                          </a>
                          <button 
                            onClick={reset}
                            className="flex items-center justify-center gap-2 py-4 bg-black/5 text-black rounded-2xl font-bold hover:bg-black/10 transition-all active:scale-[0.98]"
                          >
                            <RefreshCw size={18} /> {t.reset}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12 sm:mt-24">
          <div className="bg-stone-50/50 p-8 rounded-3xl border border-black/5 space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-orange-500">
              <RefreshCw size={24} />
            </div>
            <h3 className="font-bold text-lg">{t.freeTitle}</h3>
            <p className="text-sm text-black/50 leading-relaxed">{t.freeDesc}</p>
          </div>
          <div className="bg-orange-50/60 p-8 rounded-3xl border border-orange-100/50 space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-orange-500">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="font-bold text-lg">{t.securityTitle}</h3>
            <p className="text-sm text-black/50 leading-relaxed">{t.securityDesc}</p>
          </div>
          <div className="bg-stone-50/50 p-8 rounded-3xl border border-black/5 space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-orange-500">
              <FileVideo size={24} />
            </div>
            <h3 className="font-bold text-lg">{t.qualityTitle}</h3>
            <p className="text-sm text-black/50 leading-relaxed">{t.qualityDesc}</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/5 py-12 mt-20">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm">
          <p className="text-black/30">© 2026 Gif2Video. Built with FFmpeg.wasm</p>
          <span className="text-black/10 hidden sm:inline">|</span>
          <button 
            onClick={() => setActiveModal('terms-and-privacy')}
            className="font-medium text-black/40 hover:text-orange-500 transition-colors"
          >
            {t.termsAndPrivacy}
          </button>
        </div>
      </footer>
    </div>
  );
}
