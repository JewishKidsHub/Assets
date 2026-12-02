// Your details. Safe to be public: security comes from the upload code and the database rules.
window.CLOUD_CONFIG = {
  // The chores Firebase project (data only; nothing is stored in Firebase Storage)
  firebase: {
    databaseURL: "https://chores-1a540-default-rtdb.firebaseio.com",
    projectId: "chores-1a540"
  },
  // The GitHub repo the files are saved in. Make a new PUBLIC repo for this and put its details here.
  github: { owner: "YOUR_GITHUB_USERNAME", repo: "YOUR_REPO_NAME", branch: "main" },
  // Optional: public address of that repo if you publish it as a website. Leave out to use GitHub's own file address.
  // cdn: "https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME/",
  folder: "cloud",        // folder inside the repo
  quotaGB: 10,            // storage limit
  maxFileMB: 50           // biggest single file (GitHub's hard limit is 100)
};
