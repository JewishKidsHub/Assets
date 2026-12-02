// Your details. Everything here is safe to be public (security comes from the upload code and the database rules).
window.CLOUD_CONFIG = {
  firebase: {
    apiKey: "AIzaSyAYsM6O7rmWDD7UWaIsUfZGZndjhRQorGg",
    authDomain: "jewish-kids-hub.firebaseapp.com",
    databaseURL: "https://jewish-kids-hub-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "jewish-kids-hub",
    storageBucket: "jewish-kids-hub.firebasestorage.app",
    messagingSenderId: "97086668339",
    appId: "1:97086668339:web:4819a5b4f0990633556d46"
  },
  github: { owner: "JewishKidsHub", repo: "Assets", branch: "main" },   // where the files are saved
  cdn: "https://assets.jewishkidshub.com/",                              // public address of that repo
  folder: "cloud",                                                       // folder inside the repo
  quotaGB: 10,                                                           // storage limit
  maxFileMB: 50                                                          // biggest single file (GitHub's hard limit is 100)
};
