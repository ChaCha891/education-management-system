
 // ISHM v28 - 기사님 앱 푸시알림 서비스 워커
 // 기존 PWA 설치 기능 유지 / 로그인 데이터 캐싱 없음

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 지원하는 기사님 앱 메뉴
const ALLOWED_SECTIONS = [
  'notice',
  'tbm',
  'education',
  'listening',
  'eval'
];

// 서버에서 푸시알림 수신
self.addEventListener('push', (event) => {
  let data = {};

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (error) {
    data = {
      title: 'ISHM 새 알림',
      body: event.data ? event.data.text() : ''
    };
  }

  const section = ALLOWED_SECTIONS.includes(data.section)
    ? data.section
    : 'notice';

  const title = String(data.title || 'ISHM 새 알림');
  const body = String(data.body || '새로운 내용이 등록되었습니다.');

  const options = {
    body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: data.tag || `ishm-${section}`,
    renotify: true,
    data: {
      section,
      url: `./index.html?push_section=${section}`
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// 기사님이 알림을 누른 경우
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const section = event.notification.data?.section;
  const safeSection = ALLOWED_SECTIONS.includes(section)
    ? section
    : 'notice';

  const targetUrl = new URL(
    `./index.html?push_section=${safeSection}`,
    self.registration.scope
  ).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    // 기존에 열린 기사님 앱이 있으면 해당 창 사용
    for (const windowClient of windows) {
      if (windowClient.url.startsWith(self.registration.scope)) {
        await windowClient.navigate(targetUrl);
        return windowClient.focus();
      }
    }

    // 앱이 닫혀 있다면 새 창으로 실행
    return self.clients.openWindow(targetUrl);
  })());
});
