// ====== 簡易ストレージ（学習用）======
const loadUsers = () => JSON.parse(localStorage.getItem("users") || "{}");
const saveUsers = (u) => localStorage.setItem("users", JSON.stringify(u));
const setSession = (name) => localStorage.setItem("sessionUser", name);
const getSession = () => localStorage.getItem("sessionUser");
const clearSession = () => localStorage.removeItem("sessionUser");

// ====== DOM ======
const loginSection   = document.getElementById("login-section");
const signupSection  = document.getElementById("signup-section");
const successSection = document.getElementById("success-section");
const successUser    = document.getElementById("success-user");

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginUser = document.getElementById("login-username");
const loginPass = document.getElementById("login-password");
const loginMsg  = document.getElementById("login-msg");
const loginToggle = document.getElementById("login-toggle");
const loginSubmit = document.getElementById("login-submit");

const suUser = document.getElementById("signup-username");
const suPass = document.getElementById("signup-password");
const suMsg  = document.getElementById("signup-msg");
const suToggle = document.getElementById("signup-toggle");
const suSubmit = document.getElementById("signup-submit");

const suUserHint = document.getElementById("signup-username-hint");
const suPassHint = document.getElementById("signup-password-hint");
const loginUserHint = document.getElementById("login-username-hint");
const loginPassHint = document.getElementById("login-password-hint");

const strengthBar = document.getElementById("strength");

// ====== ユーティリティ ======
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));

function showSuccess(username){
  loginSection.classList.add("hidden");
  signupSection.classList.add("hidden");
  successSection.classList.remove("hidden");
  successUser.textContent = `${username} さん、ようこそ！`;
}

function backToForms(){
  successSection.classList.add("hidden");
  loginSection.classList.remove("hidden");
  signupSection.classList.remove("hidden");
}

// パスワード可視化
function toggleVisibility(input, btn){
  if(input.type === "password"){ input.type = "text"; btn.textContent = "🙈"; }
  else { input.type = "password"; btn.textContent = "👁️"; }
}

// 簡易パスワード強度
function calcStrength(pw){
  let s = 0;
  if(pw.length >= 8) s++;
  if(/[A-Z]/.test(pw)) s++;
  if(/[a-z]/.test(pw)) s++;
  if(/[0-9]/.test(pw)) s++;
  if(/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s,4); // 0~4
}
function renderStrength(pw){
  const s = calcStrength(pw);
  const pct = [0,25,50,75,100][s];
  strengthBar.style.width = pct+"%";
  strengthBar.style.background = ["#e5e7eb","#fca5a5","#fdba74","#fde047","#86efac"][s];
}

// 入力バリデーション（即時）
function validateSignup(){
  let ok = true;

  if(suUser.value.trim().length < 3){
    suUser.setAttribute("aria-invalid","true");
    suUserHint.textContent = "3文字以上で入力してください。";
    ok = false;
  }else{
    suUser.removeAttribute("aria-invalid");
    suUserHint.textContent = "";
  }

  const pw = suPass.value;
  renderStrength(pw);
  if(pw.length < 6){
    suPass.setAttribute("aria-invalid","true");
    // 既存の説明は残しつつ補足
    // suPassHint.textContent = "6文字以上を推奨します。";
  }else{
    suPass.removeAttribute("aria-invalid");
  }

  suSubmit.disabled = !ok;
}
function validateLogin(){
  let ok = true;
  if(!loginUser.value.trim()){
    loginUser.setAttribute("aria-invalid","true");
    loginUserHint.textContent = "ユーザー名を入力してください。";
    ok = false;
  }else{
    loginUser.removeAttribute("aria-invalid");
    loginUserHint.textContent = "";
  }
  if(!loginPass.value){
    loginPass.setAttribute("aria-invalid","true");
    loginPassHint.textContent = "パスワードを入力してください。";
    ok = false;
  }else{
    loginPass.removeAttribute("aria-invalid");
    loginPassHint.textContent = "";
  }
  loginSubmit.disabled = !ok;
}

// CapsLock検知
function wireCapsHint(input, hintEl){
  input.addEventListener("keyup", (e)=>{
    const on = e.getModifierState && e.getModifierState("CapsLock");
    hintEl.textContent = on ? "Caps Lockがオンです。" : "";
  });
}

// ====== イベント束ね ======
suUser.addEventListener("input", validateSignup);
suPass.addEventListener("input", validateSignup);
loginUser.addEventListener("input", validateLogin);
loginPass.addEventListener("input", validateLogin);
wireCapsHint(loginPass, loginPassHint);
wireCapsHint(suPass, suPassHint);

loginToggle.addEventListener("click", ()=>toggleVisibility(loginPass, loginToggle));
suToggle.addEventListener("click", ()=>toggleVisibility(suPass, suToggle));

// ====== 新規登録 ======
signupForm.addEventListener("submit", async (e)=>{
  e.preventDefault();
  validateSignup();
  if(suSubmit.disabled) return;

  suMsg.textContent = "";
  suSubmit.disabled = true; suSubmit.textContent = "登録中…";
  await sleep(400); // ローディング感

  const username = suUser.value.trim();
  const password = suPass.value;
  const users = loadUsers();

  if(users[username]){
    suMsg.textContent = "このユーザー名は既に存在します。";
    suSubmit.disabled = false; suSubmit.textContent = "登録";
    return;
  }
  users[username] = { password }; // 学習用：平文（本番はハッシュ化を）
  saveUsers(users);
  setSession(username);
  showSuccess(username);
});

// ====== ログイン ======
loginForm.addEventListener("submit", async (e)=>{
  e.preventDefault();
  validateLogin();
  if(loginSubmit.disabled) return;

  loginMsg.textContent = "";
  loginSubmit.disabled = true; loginSubmit.textContent = "ログイン中…";
  await sleep(350);

  const username = loginUser.value.trim();
  const password = loginPass.value;
  const users = loadUsers();

  if(users[username] && users[username].password === password){
    setSession(username);
    showSuccess(username);
  }else{
    loginMsg.textContent = "ユーザー名またはパスワードが違います。";
    loginSubmit.disabled = false; loginSubmit.textContent = "ログイン";
  }
});

// ====== 成功画面の操作 ======
document.getElementById("logout").addEventListener("click", ()=>{
  clearSession();
  backToForms();
  loginForm.reset(); signupForm.reset();
  loginMsg.textContent = ""; suMsg.textContent = "";
  strengthBar.style.width = "0%";
  validateLogin(); validateSignup();
});

document.getElementById("back-to-forms").addEventListener("click", (e)=>{
  e.preventDefault();
  backToForms();
});

// 起動時：セッション復帰
(function init(){
  validateLogin(); validateSignup();
  const u = getSession();
  if(u){ showSuccess(u); }
})();
