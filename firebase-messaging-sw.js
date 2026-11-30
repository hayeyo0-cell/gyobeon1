// 교번앱 푸시 알림 받기용 (Firebase Cloud Messaging)
// 이 파일은 교번앱 저장소(gyobeon1) 맨 위 폴더에 app.js·index.html과 같은 곳에 올려주세요.
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBrBlZXbA-Tt68cnXk2XKQYms7wI3owCVI",
  projectId: "vacation-31f9f",
  messagingSenderId: "1015564758748",
  appId: "1:1015564758748:web:11561d3fcf11f564308e19"
});

// 알림 표시는 FCM이 자동으로 해줘요 (webpush.notification). 여기선 받기만 준비해요.
firebase.messaging();

// 알림을 누르면 교번앱이 열려요 (보내는 쪽에서 fcm_options.link로 지정)
