// Supper Twice: the app's JavaScript.
//
// Never put secret keys in this file: anyone can read it in their browser.
// The "publishable" key below is made to be public. Your data is protected by
// signing in, plus the row-level security rules in supabase/migrations.
const SUPABASE_URL = "https://kmjelvwxushqxjevqcvh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_SWnAVwHf-Xpa_Obd5GXmhA_n4EN_DXR";

// The links in our "confirm your email" and "reset your password" messages
// bring people back here.
// It must also be on the allowed list in Supabase (Authentication > URL Configuration).
const SITE_URL = "https://bekkele.github.io/food-log/";

// Cloudflare Turnstile's "site key", for checking that people aren't bots.
// It's made to be public. Its partner, the secret key, belongs only in Supabase.
// While this is empty, the check is off.
const TURNSTILE_SITE_KEY = "0x4AAAAAAHHEG5kfP76vH_hL";

// Supabase adds details to the end of our web address when someone opens a link:
// what kind of link it was, or an error if it has expired.
// We read them first, because Supabase's library may tidy the address up.
const linkDetails = new URLSearchParams(window.location.hash.slice(1));
const linkError = linkDetails.get("error_code");
const isPasswordReset = linkDetails.get("type") === "recovery";

const database = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const welcome = document.querySelector("#welcome");
const pageHeader = document.querySelector("header");
const signInSection = document.querySelector("#sign-in-section");
const signInForm = document.querySelector("#sign-in-form");
const signInMessage = document.querySelector("#sign-in-message");
const showSignUpButton = document.querySelector("#show-sign-up");
const signOutButton = document.querySelector("#sign-out");

const signUpSection = document.querySelector("#sign-up-section");
const signUpHeading = document.querySelector("#sign-up-heading");
const signUpForm = document.querySelector("#sign-up-form");
const signUpMessage = document.querySelector("#sign-up-message");
const showSignInButton = document.querySelector("#show-sign-in");

const showForgotButton = document.querySelector("#show-forgot");
const forgotSection = document.querySelector("#forgot-section");
const forgotHeading = document.querySelector("#forgot-heading");
const forgotForm = document.querySelector("#forgot-form");
const forgotMessage = document.querySelector("#forgot-message");
const forgotBackButton = document.querySelector("#forgot-back");

const newPasswordSection = document.querySelector("#new-password-section");
const newPasswordHeading = document.querySelector("#new-password-heading");
const newPasswordForm = document.querySelector("#new-password-form");
const newPasswordMessage = document.querySelector("#new-password-message");

const foodLog = document.querySelector("#food-log");
const formHeading = document.querySelector("#form-heading");
const form = document.querySelector("#dish-form");
const message = document.querySelector("#message");
const dishExtras = document.querySelector("#dish-extras");
const loader = document.querySelector("#loader");
const listMessage = document.querySelector("#list-message");
const homeEmpty = document.querySelector("#home-empty");
const homeList = document.querySelector("#home-list");

const screens = document.querySelector("#screens");
const showJournalButton = document.querySelector("#show-journal");
const showLogButton = document.querySelector("#show-log");
const showToMakeButton = document.querySelector("#show-to-make");
const showCookbookButton = document.querySelector("#show-cookbook");
const journalScreen = document.querySelector("#journal-screen");
const monthHeading = document.querySelector("#month-heading");
const monthSummary = document.querySelector("#month-summary");
const previousMonthButton = document.querySelector("#previous-month");
const nextMonthButton = document.querySelector("#next-month");
const calendarDays = document.querySelector("#calendar-days");
const dayDishes = document.querySelector("#day-dishes");
const dayDetails = document.querySelector("#day-details");
const logFirstDishButton = document.querySelector("#log-first-dish");
const noDate = document.querySelector("#no-date");
const noDateCount = document.querySelector("#no-date-count");
const noDateList = document.querySelector("#no-date-list");
const partnerSection = document.querySelector("#partner-section");
const inviteDetails = document.querySelector("#invite-details");
const inviteCode = document.querySelector("#invite-code");
const inviteExpiry = document.querySelector("#invite-expiry");
const copyInviteButton = document.querySelector("#copy-invite");
const createInviteButton = document.querySelector("#create-invite");
const inviteMessage = document.querySelector("#invite-message");
const inviteScreen = document.querySelector("#invite-screen");
const inviteHeading = document.querySelector("#invite-heading");
const exampleRating = document.querySelector("#example-rating");
const aloneSection = document.querySelector("#alone-section");
const joinForm = document.querySelector("#join-form");
const joinMessage = document.querySelector("#join-message");
const leaveSection = document.querySelector("#leave-section");
const leaveDetails = document.querySelector("#leave-details");
const leaveButton = document.querySelector("#leave-household");
const stayButton = document.querySelector("#stay");
const leaveMessage = document.querySelector("#leave-message");
const logScreen = document.querySelector("#log-screen");
const dishScreen = document.querySelector("#dish-screen");
const recipeScreen = document.querySelector("#recipe-screen");
const recipeHeading = document.querySelector("#recipe-heading");
const recipeCard = document.querySelector("#recipe-card");
const madeScreen = document.querySelector("#made-screen");
const madeHeading = document.querySelector("#made-heading");
const madeDishName = document.querySelector("#made-dish");
const madeForm = document.querySelector("#made-form");
const madeMessage = document.querySelector("#made-message");
const newRecipeScreen = document.querySelector("#new-recipe-screen");
const newRecipeHeading = document.querySelector("#new-recipe-heading");
const newRecipeForm = document.querySelector("#new-recipe-form");
const newRecipeMessage = document.querySelector("#new-recipe-message");
const addRecipeButton = document.querySelector("#add-recipe");
const madeSavingHint = document.querySelector("#made-saving-hint");
const madeSaveButton = document.querySelector("#made-save");
const homeHeading = document.querySelector("#home-heading");
const homeIntro = document.querySelector("#home-intro");
const dishCard = document.querySelector("#dish-card");
const toMakeScreen = document.querySelector("#to-make-screen");
const cookbookScreen = document.querySelector("#cookbook-screen");
const cookbookHeading = document.querySelector("#cookbook-heading");
const cookbookMessage = document.querySelector("#cookbook-message");
const cookbookList = document.querySelector("#cookbook-list");
const showEverythingButton = document.querySelector("#show-everything");
const showMakeAgainButton = document.querySelector("#show-make-again");
const compareScreen = document.querySelector("#compare-screen");
const compareCard = document.querySelector("#compare-card");
const showAccountButton = document.querySelector("#show-account");
const accountScreen = document.querySelector("#account-screen");
const accountEmail = document.querySelector("#account-email");
const profileForm = document.querySelector("#profile-form");
const profilePicture = document.querySelector("#profile-picture");
const profileMessage = document.querySelector("#profile-message");
const sharingWith = document.querySelector("#sharing-with");

// Who is signed in. We use it to tell your ratings from your partner's.
let currentUserId = null;

// Your name and picture, and your partner's. They stay empty until someone adds them.
let me = {};
let partner = {};

// Your household's dishes, kept here so the Journal and Cookbook can use them too.
let allDishes = [];

// ---------- Switching between the parts of the page ----------

// Shows one part of the page and hides the others.
function showOnly(part) {
  const parts = [signInSection, signUpSection, forgotSection, newPasswordSection, foodLog];
  for (const each of parts) each.hidden = each !== part;
  welcome.hidden = part === foodLog;
  // The styles use this to put our name on top of the welcome map.
  document.body.classList.toggle("signed-out", part !== foodLog);
  showAccountButton.hidden = part !== foodLog;
}

// Clears the dishes and messages from the page, for when you sign out or
// leave a household.
function clearFoodLog() {
  forgetPlaces();
  dishCard.replaceChildren();
  recipeCard.replaceChildren();
  compareCard.replaceChildren();
  homeList.replaceChildren();
  clearDishForm();
  madeFormParts.clear();
  madeMessage.textContent = "";
  recipeFormParts.clear();
  newRecipeMessage.textContent = "";
  message.textContent = "";
  allDishes = [];
  calendarDays.replaceChildren();
  dayDishes.replaceChildren();
  dayDetails.replaceChildren();
  noDate.open = false;
  noDateList.replaceChildren();
  cookbookList.replaceChildren();
  cookbookMessage.textContent = "";
  onlyMakeAgain = false;
  listMessage.textContent = "";
  hidePartnerSection();
  hideProfile();
  screens.hidden = true;
  showScreen(null);
}

function showSignIn() {
  showOnly(signInSection);
  clearFoodLog();
}

async function showFoodLog(user) {
  currentUserId = user.id;
  accountEmail.textContent = user.email;
  showOnly(foodLog);
  await Promise.all([showDishes(), showPartnerSection()]);
}

// ---------- Checking for bots ----------

const BOT_CHECK_FAILED =
  "We couldn't check that you're not a bot. Refresh the page and try again. " +
  "If you use an ad blocker, try turning it off for Supper Twice.";

// If Cloudflare hasn't answered by then, we stop, so the form never gets stuck.
const BOT_CHECK_SECONDS = 30;

// Asks Cloudflare whether this looks like a person. Most people see nothing.
// Gives back a one-time token for Supabase, or null if the check didn't work.
async function checkForBots(form, message) {
  if (!TURNSTILE_SITE_KEY) return ""; // The check is off.

  const waitingMessage = message.textContent;
  let widget;
  let timer;

  try {
    const token = await new Promise((resolve, reject) => {
      timer = setTimeout(reject, BOT_CHECK_SECONDS * 1000);
      // If Cloudflare's script didn't load, this line fails and we go to "catch".
      widget = turnstile.render(form.querySelector(".bot-check"), {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: "interaction-only", // Stay hidden unless we need the person.
        size: "flexible",
        theme: "light",
        callback: resolve,
        "error-callback": reject,
        "unsupported-callback": reject, // The browser is too old for the check.
        "before-interactive-callback": () => {
          clearTimeout(timer); // People can take their time.
          message.textContent = "One quick check: tick the box above to show you're human.";
        },
      });
    });
    message.textContent = waitingMessage;
    return token;
  } catch {
    message.textContent = BOT_CHECK_FAILED;
    return null;
  } finally {
    clearTimeout(timer);
    // Each token works once, so we start fresh every time.
    if (widget) turnstile.remove(widget);
  }
}

// ---------- Signing in ----------

function describeSignInError(error) {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match. Please try again.";
    case "email_not_confirmed":
      return "Your email isn't confirmed yet. Tap the link we emailed you, then sign in.";
    case "captcha_failed":
      return BOT_CHECK_FAILED;
    default:
      return "We couldn't sign you in just now. Check your connection and try again.";
  }
}

signInForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stay on this page instead of reloading.

  const button = signInForm.querySelector("button");
  button.disabled = true; // Prevents a double tap from sending twice.
  signInMessage.textContent = "Signing in…";

  const captchaToken = await checkForBots(signInForm, signInMessage);
  if (captchaToken === null) {
    button.disabled = false;
    return;
  }

  const { data, error } = await database.auth.signInWithPassword({
    email: signInForm.elements.email.value.trim(),
    password: signInForm.elements.password.value,
    options: { captchaToken },
  });

  button.disabled = false;

  if (error) {
    signInMessage.textContent = describeSignInError(error);
    return;
  }

  signInMessage.textContent = "";
  signInForm.reset();
  await showFoodLog(data.user);
  monthHeading.focus(); // Moves keyboard and screen reader users to the new content.
});

signOutButton.addEventListener("click", async () => {
  // "local" signs out this device only, not your other ones.
  await database.auth.signOut({ scope: "local" });
  showSignIn();
  signInForm.elements.email.focus();
});

// ---------- Creating an account ----------

showSignUpButton.addEventListener("click", () => {
  showOnly(signUpSection);
  signUpForm.hidden = false;
  signInMessage.textContent = "";
  signUpMessage.textContent = "";
  signUpHeading.textContent = "Create your account";
  signUpForm.elements.email.focus();
});

showSignInButton.addEventListener("click", () => {
  signUpForm.reset();
  showSignIn();
  signInForm.elements.email.focus();
});

function describeSignUpError(error) {
  switch (error.code) {
    case "weak_password":
      return "That password is too easy to guess. Try a longer one, with at least 8 characters.";
    case "email_address_invalid":
      return "That email address doesn't look right. Check it and try again.";
    case "signup_disabled":
      return "Supper Twice isn't open to new accounts yet. Please check back soon.";
    case "captcha_failed":
      return BOT_CHECK_FAILED;
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "We can't send more emails right now. Please try again in an hour.";
    default:
      return "We couldn't create your account just now. Check your connection and try again.";
  }
}

signUpForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = signUpForm.querySelector("button");
  const email = signUpForm.elements.email.value.trim();
  button.disabled = true;
  signUpMessage.textContent = "Creating your account…";

  const captchaToken = await checkForBots(signUpForm, signUpMessage);
  if (captchaToken === null) {
    button.disabled = false;
    return;
  }

  const { error } = await database.auth.signUp({
    email,
    password: signUpForm.elements.password.value,
    options: { emailRedirectTo: SITE_URL, captchaToken },
  });

  button.disabled = false;

  if (error) {
    signUpMessage.textContent = describeSignUpError(error);
    return;
  }

  // Supabase doesn't tell us if the email already has an account. That keeps
  // people's accounts private, so this message has to work either way.
  signUpForm.reset();
  signUpForm.hidden = true;
  signUpHeading.textContent = "Check your email";
  signUpMessage.textContent =
    `If ${email} is new here, we've sent it a link. Tap the link to finish and start your food log. ` +
    "Can't see it? Check your spam folder. If you already have an account, sign in instead.";
  signUpHeading.focus();
});

// ---------- Resetting a password ----------

showForgotButton.addEventListener("click", () => {
  showOnly(forgotSection);
  forgotForm.hidden = false;
  signInMessage.textContent = "";
  forgotMessage.textContent = "";
  forgotHeading.textContent = "Reset your password";
  // If they've already typed their email, bring it along.
  forgotForm.elements.email.value = signInForm.elements.email.value;
  forgotForm.elements.email.focus();
});

forgotBackButton.addEventListener("click", () => {
  forgotForm.reset();
  showSignIn();
  signInForm.elements.email.focus();
});

function describeForgotError(error) {
  switch (error.code) {
    case "captcha_failed":
      return BOT_CHECK_FAILED;
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "We can't send more emails right now. Please try again in an hour.";
    default:
      return "We couldn't send the link just now. Check your email address and connection, then try again.";
  }
}

forgotForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = forgotForm.querySelector("button");
  const email = forgotForm.elements.email.value.trim();
  button.disabled = true;
  forgotMessage.textContent = "Sending your link…";

  const captchaToken = await checkForBots(forgotForm, forgotMessage);
  if (captchaToken === null) {
    button.disabled = false;
    return;
  }

  const { error } = await database.auth.resetPasswordForEmail(email, {
    redirectTo: SITE_URL,
    captchaToken,
  });

  button.disabled = false;

  if (error) {
    forgotMessage.textContent = describeForgotError(error);
    return;
  }

  // As with sign-up, we never say whether an email has an account.
  forgotForm.reset();
  forgotForm.hidden = true;
  forgotHeading.textContent = "Check your email";
  forgotMessage.textContent =
    `If ${email} has an account, we've sent it a link. Tap the link to choose a new password. ` +
    "Can't see it? Check your spam folder.";
  forgotHeading.focus();
});

function describeNewPasswordError(error) {
  switch (error.code) {
    case "same_password":
      return "That's your current password. Choose a different one, or refresh the page to keep it.";
    case "weak_password":
      return "That password is too easy to guess. Try a longer one, with at least 8 characters.";
    default:
      return "We couldn't save your new password just now. Check your connection and try again.";
  }
}

newPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = newPasswordForm.querySelector("button");
  button.disabled = true;
  newPasswordMessage.textContent = "Saving…";

  // Opening the link signed them in, so Supabase knows whose password to change.
  const { data, error } = await database.auth.updateUser({
    password: newPasswordForm.elements.password.value,
  });

  button.disabled = false;

  if (error) {
    newPasswordMessage.textContent = describeNewPasswordError(error);
    return;
  }

  newPasswordForm.reset();
  newPasswordMessage.textContent = "";
  await showFoodLog(data.user);
  monthHeading.focus();
  // If the dishes didn't load, keep that message instead.
  if (!listMessage.textContent) {
    listMessage.textContent = "Your new password is saved, and you're signed in.";
  }
});

// ---------- Names and pictures ----------

// Gets both names and pictures. If that doesn't work, we keep the ones we have.
async function loadPeople() {
  // Supabase only sends back people from your own household.
  const { data: profiles, error } = await database
    .from("profiles")
    .select("user_id, name, photo_path");
  if (error) return;

  const photoLinks = await getPhotoLinks(profiles, "profile-photos");
  for (const profile of profiles) profile.photoLink = photoLinks.get(profile.photo_path);

  me = profiles.find((profile) => profile.user_id === currentUserId) ?? {};
  partner = profiles.find((profile) => profile.user_id !== currentUserId) ?? {};

  sharingWith.textContent = partner.name ?? "your partner";
  profileForm.elements.name.value = me.name ?? "";
  profilePicture.replaceChildren(createPicture(me));
  profileForm.querySelector("button").disabled = false;
}

function hideProfile() {
  me = {};
  partner = {};
  profileForm.reset();
  profileForm.querySelector("button").disabled = true; // Until we know your current name.
  profilePicture.replaceChildren();
  profileMessage.textContent = "";
}

// Makes a round picture of "me" or "partner". No picture yet? It shows their initial.
function createPicture(person) {
  const picture = document.createElement(person.photoLink ? "img" : "span");
  picture.className = person === me ? "picture mine" : "picture";

  if (person.photoLink) {
    picture.src = person.photoLink;
    picture.alt = ""; // Their name is always beside it.
  } else {
    // Spreading the name keeps a first letter like an emoji in one piece.
    const [initial] = [...(person.name ?? (person === me ? "You" : "Partner"))];
    picture.textContent = initial.toUpperCase();
    picture.setAttribute("aria-hidden", "true");
  }
  return picture;
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = profileForm.querySelector("button");
  button.disabled = true;
  profileMessage.textContent = "Saving…";

  const changes = { name: getText(profileForm.elements.name) };
  const photo = profileForm.elements.photo.files[0];
  const oldPath = me.photo_path;

  try {
    // Without a new picture, the old one stays.
    if (photo) changes.photo_path = await uploadProfilePhoto(photo);
  } catch (error) {
    profileMessage.textContent = error.message;
    button.disabled = false;
    return;
  }

  // "Upsert" adds your profile, or updates it if you already have one.
  const { error } = await database.from("profiles").upsert(changes, { onConflict: "user_id" });
  button.disabled = false;

  if (error) {
    profileMessage.textContent = "That didn't save. Check your connection and try again.";
    return;
  }

  // Nobody can see the old picture now, so delete it.
  if (photo && oldPath) await database.storage.from("profile-photos").remove([oldPath]);

  profileForm.elements.photo.value = "";
  profileMessage.textContent = "Saved. Looking good!";
  await showDishes(); // Your name and picture show on every dish, so draw them again.
});

const PROFILE_PHOTO_SIDE = 400; // In pixels. These show small, so they can be small.

// Uploads the picture to your own private folder and gives back its path.
async function uploadProfilePhoto(file) {
  let smallPhoto;
  try {
    smallPhoto = await shrinkPhoto(file, PROFILE_PHOTO_SIDE);
  } catch {
    throw new Error("We couldn't open that picture. Try a JPEG or PNG.");
  }

  const path = `${currentUserId}/${crypto.randomUUID()}.jpg`;
  const { error } = await database.storage
    .from("profile-photos")
    .upload(path, smallPhoto, { contentType: "image/jpeg" });

  if (error) throw new Error("Your picture didn't upload. Check your connection and try again.");
  return path;
}

// ---------- Sharing with a partner ----------

function hidePartnerSection() {
  partnerSection.hidden = true;
  aloneSection.hidden = true;
  inviteDetails.hidden = true;
  inviteCode.textContent = "";
  inviteMessage.textContent = "";
  joinForm.reset();
  joinMessage.textContent = "";

  leaveSection.hidden = true;
  leaveDetails.open = false;
  leaveMessage.textContent = "";
}

// On your own? You can invite someone. Already sharing? You can leave.
async function showPartnerSection() {
  hidePartnerSection();

  // Supabase only sends back people from your own household.
  const { data: members, error } = await database.from("household_members").select("user_id");
  if (error) return;

  // The styles use this to hide "Waiting on your partner" when you don't have one yet.
  foodLog.classList.toggle("on-your-own", members.length === 1);

  if (members.length === 1) {
    await showInvite();
    partnerSection.hidden = false;
    aloneSection.hidden = false;
  } else {
    leaveSection.hidden = false;
  }
}

// Opens the invite screen, from the Journal or your account.
for (const button of document.querySelectorAll(".open-invite")) {
  button.addEventListener("click", () => {
    // Made-up scores, to show how your ratings sit together.
    exampleRating.replaceChildren(
      createRatingScale({
        ratings: [
          { user_id: currentUserId, score: 4 },
          { user_id: "partner", score: 5 },
        ],
      })
    );
    openScreen("invite");
    // "I have a code" goes straight to the box for it.
    if (button.id === "have-code") joinForm.elements.code.focus();
    else inviteHeading.focus({ preventScroll: true });
  });
}

// Shows your household's code, if there's one that still works.
async function showInvite() {
  const { data: invite } = await database
    .from("household_invites")
    .select("code, expires_at")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  inviteDetails.hidden = !invite;
  createInviteButton.textContent = invite ? "Make a new code" : "Make your code";
  createInviteButton.className = invite ? "text-button" : ""; // Copying it is the main step now.
  if (!invite) return false;

  // A dash in the middle makes the code easier to read. It works without it too.
  inviteCode.textContent = `${invite.code.slice(0, 4)}-${invite.code.slice(4)}`;
  const lastDay = new Date(invite.expires_at).toLocaleDateString("en-CA"); // YYYY-MM-DD
  inviteExpiry.textContent = `It works once, until ${lastDay}.`;
  return true;
}

createInviteButton.addEventListener("click", async () => {
  const isReplacing = !inviteDetails.hidden;
  createInviteButton.disabled = true;
  inviteMessage.textContent = "Making your code…";

  const { error } = await database.rpc("create_invite");
  const isShown = !error && (await showInvite());

  createInviteButton.disabled = false;

  if (error?.code === "42501") {
    inviteMessage.textContent = "You already share this food log. Refresh the page to see the latest.";
  } else if (!isShown) {
    inviteMessage.textContent = "We couldn't make a code just now. Check your connection and try again.";
  } else {
    inviteMessage.textContent = isReplacing
      ? "Here's your new code. The old one no longer works."
      : "Your code is ready.";
  }
});

copyInviteButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(inviteCode.textContent);
    inviteMessage.textContent = "Copied. Paste it into a message to your partner.";
  } catch {
    inviteMessage.textContent = "Copying didn't work. You can select the code above and copy it.";
  }
});

// What to say for each answer the database can give, apart from "joined".
const JOIN_MESSAGES = {
  invalid: "That code didn't work. Check for typos, or ask your partner for a new one.",
  own_code: "That's your own code. Send it to your partner, and they can enter it.",
  already_shared: "You already share a food log. Refresh the page to see the latest.",
  has_dishes:
    "You've already logged dishes, and joining would leave them behind, so nothing has changed. " +
    "Send your partner a code instead, and they can join you.",
};

joinForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = joinForm.querySelector("button");
  button.disabled = true;
  joinMessage.textContent = "Joining…";

  const { data: answer, error } = await database.rpc("join_household", {
    invite_code: joinForm.elements.code.value,
  });

  button.disabled = false;

  if (error || answer !== "joined") {
    joinMessage.textContent =
      JOIN_MESSAGES[answer] ?? "We couldn't check that code just now. Check your connection and try again.";
    return;
  }

  // Start on the Journal, where your partner's dishes are.
  forgetPlaces();
  showScreen("journal");
  monthHeading.focus();
  await Promise.all([showDishes(), showPartnerSection()]);
  // If the dishes didn't load, keep that message instead.
  if (!listMessage.textContent) {
    listMessage.textContent = "You're in! You two now share one food log.";
  }
});

stayButton.addEventListener("click", () => {
  leaveDetails.open = false;
  leaveMessage.textContent = "";
  leaveDetails.querySelector("summary").focus();
});

leaveButton.addEventListener("click", async () => {
  leaveButton.disabled = true;
  leaveMessage.textContent = "Leaving…";

  const { error } = await database.rpc("leave_household");

  leaveButton.disabled = false;

  if (error) {
    leaveMessage.textContent =
      error.code === "42501"
        ? "Your partner has already left, so this log is yours. Refresh the page to see the latest."
        : "We couldn't do that just now, so you're still sharing. Check your connection and try again.";
    return;
  }

  // Take the shared dishes off the page, then load your new, empty log.
  clearFoodLog();
  await Promise.all([showDishes(), showPartnerSection()]);
  monthHeading.focus();
  if (!listMessage.textContent) {
    listMessage.textContent = "You've left the shared log. This one is all yours.";
  }
});

// ---------- Loader ----------

const LOADER_DISHES = ["noodles", "pizza", "tacos", "curry", "eggs", "burger", "pasta", "pancakes"];
let loaderPosition = 0;

// The browser tells us each time the loader finishes a full turn.
// That's when we swap in the next dish.
loader.addEventListener("animationiteration", () => {
  loaderPosition = (loaderPosition + 1) % LOADER_DISHES.length;
  loader.src = `images/${LOADER_DISHES[loaderPosition]}.svg`;
});

// ---------- Dishes ----------

// Today's date as YYYY-MM-DD, in the user's own time zone.
function getToday() {
  return formatDate(new Date());
}

function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatPrice(price) {
  return `$${price.toFixed(2)} CAD`;
}

// "1 serving" or "4 servings"
function formatServings(servings) {
  return servings === 1 ? "1 serving" : `${servings} servings`;
}

// "$21.00 CAD · $4.00 CAD tip · 1 serving · 2026-12-20", leaving out anything that's missing.
function describeDetails(dish) {
  const details = [];
  if (dish.price_cad !== null) details.push(formatPrice(dish.price_cad));
  if (dish.tip_cad !== null) details.push(`${formatPrice(dish.tip_cad)} tip`);
  if (dish.servings) details.push(formatServings(dish.servings));
  if (dish.eaten_on) details.push(dish.eaten_on);
  return details.join(" · ");
}

// Adds a line of text to a dish card, but only if there's something to show.
function addLine(item, text, className = "") {
  if (!text) return;
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text; // Shows what was typed as plain text, never as code.
  item.append(line);
}

// Photos are private, so we ask Supabase for links that stop working after an hour.
// Gives back a Map, so we can look up a photo's link by its path.
async function getPhotoLinks(items, folder = "dish-photos") {
  const paths = items.map((item) => item.photo_path).filter(Boolean);
  if (paths.length === 0) return new Map();

  const { data } = await database.storage.from(folder).createSignedUrls(paths, 3600);
  return new Map((data ?? []).map((photo) => [photo.path, photo.signedUrl]));
}

function addPhoto(item, path, link, description) {
  if (!path) return;

  if (!link) {
    addLine(item, "This photo didn't load. Refresh the page to try again.");
    return;
  }

  const photo = document.createElement("img");
  photo.src = link;
  photo.alt = description;
  photo.loading = "lazy"; // Waits to download until you scroll near it.
  item.append(photo);
}

// What we ask for with each homemade meal. "ratings:home_ratings" means
// "get the home_ratings, but call them ratings", so they work like a dish's ratings.
const HOME_MEAL_COLUMNS =
  "id, made_on, cost_cad, servings, notes, photo_path, created_at, ratings:home_ratings(user_id, score, comment)";

async function showDishes() {
  // Only show the loader when there are no dishes on the page yet.
  if (allDishes.length === 0) {
    loader.hidden = false;
    listMessage.textContent = "Loading your dishes…";
  }

  // Supabase only sends back dishes from your own household.
  // Each dish arrives with its ratings (0, 1 or 2 of them) attached.
  // Newest meal first. For the same day, the latest one logged is on top.
  const loadingDishes = database
    .from("dishes")
    .select(`id, dish, restaurant, location, price_cad, tip_cad, servings, eaten_on, notes, photo_path, recipe_url, ingredients, steps, is_own_recipe, created_at, ratings(user_id, score, comment), saved_dishes(created_at), make_again(created_at), home_meals(${HOME_MEAL_COLUMNS})`)
    .order("eaten_on", { ascending: false, nullsFirst: false }) // No date? Goes last.
    .order("created_at", { ascending: false });

  // Get everyone's names and pictures at the same time, so they're ready for the ratings.
  const [{ data: dishes, error }] = await Promise.all([loadingDishes, loadPeople()]);

  // Get links for the restaurant photos and the homemade ones together.
  const photoLinks = error
    ? new Map()
    : await getPhotoLinks(dishes.flatMap((dish) => [dish, ...dish.home_meals]));

  loader.hidden = true;

  if (error) {
    listMessage.textContent = "We couldn't load your dishes. Refresh the page to try again.";
    return;
  }

  listMessage.textContent = "";
  for (const dish of dishes) {
    dish.photoLink = photoLinks.get(dish.photo_path);
    for (const meal of dish.home_meals) meal.photoLink = photoLinks.get(meal.photo_path);
  }
  allDishes = dishes;

  // The first time your dishes load, open the Journal on this month.
  if (screens.hidden) {
    screens.hidden = false;
    journalMonth = getToday().slice(0, 7);
    // Already opened your account while waiting? Then stay there.
    if (accountScreen.hidden) showScreen("journal");
  }
  showJournal();
  showHomeList();
}

// ---------- Going into a screen and back ----------

// Some screens open from another one: a dish, its recipe, and "We made it".
// We remember each place you came from, so "Back" can retrace your steps.
let placesBefore = [];
let openedDishId = null; // The dish those screens are showing.
let openedMealId = null; // The homemade version the compare screen is showing.
let afterReturn = null; // Something to show once you're back on a screen, like what you just saved.

function getOpenedDish() {
  return allDishes.find((dish) => dish.id === openedDishId);
}

// Opens one of those screens. "itemId" is what you tapped in the Journal, if you came from there.
function openScreen(name, itemId) {
  placesBefore.push({
    screen: currentScreen,
    scroll: window.scrollY,
    button: document.activeElement,
    itemId,
    mealId: openedMealId,
  });
  // Adds a step to the browser's history, so the phone's back button goes back one screen
  // instead of leaving Supper Twice.
  history.pushState({ depth: placesBefore.length }, "");
  showScreen(name);
}

// Goes back to a place you came from, at the same spot on the page.
function returnTo({ screen, scroll, button, itemId, mealId }) {
  // Redraw it first, so it includes anything you've just changed.
  if (screen === "dish") showDish(getOpenedDish());
  if (screen === "recipe") showRecipe(getOpenedDish());
  if (screen === "compare") showCompare(getOpenedDish(), mealId);
  if (screen === "journal") showJournal(itemId);
  if (screen === "to-make") showHomeList();
  if (screen === "cookbook") showCookbook();
  showScreen(screen);

  // Put the keyboard back where it was too.
  if (screen === "journal" && itemId) {
    button = dayDetails.querySelector("button");
  } else if (screen === "to-make") {
    button = homeList.querySelector(`[data-dish="${openedDishId}"]`) ?? homeHeading;
  } else if (screen === "compare") {
    button = compareCard.querySelector("h2"); // Redrawn, so the old button has gone.
  } else if (screen === "cookbook" && button !== addRecipeButton) {
    button = cookbookList.querySelector(`[data-dish="${openedDishId}"]`) ?? addRecipeButton;
  }
  button?.focus({ preventScroll: true });
  window.scrollTo(0, scroll);

  afterReturn?.();
  afterReturn = null;
}

// Starts fresh when you tap a tab, and tidies the browser's history to match.
function forgetPlaces() {
  if (placesBefore.length > 0) history.go(-placesBefore.length);
  placesBefore = [];
}

for (const button of document.querySelectorAll(".back-button")) {
  button.addEventListener("click", () => history.back());
}

// Runs for our back buttons, the phone's back button and swiping back.
window.addEventListener("popstate", (event) => {
  const depth = event.state?.depth ?? 0;
  if (depth >= placesBefore.length) return; // Nothing to go back to.
  const place = placesBefore[depth];
  placesBefore = placesBefore.slice(0, depth);
  returnTo(place);
});

// After a refresh you start on the Journal, so forget how deep you were.
if (history.state?.depth) history.replaceState(null, "");

// ---------- The dish screen ----------

// Opens a dish on its own screen.
function openDish(dish, itemId) {
  // Came here from this dish? Then go back, so the steps don't pile up.
  if (placesBefore.at(-1)?.screen === "dish") {
    history.back();
    return;
  }
  openedDishId = dish.id;
  showDish(dish);
  openScreen("dish", itemId);
  dishCard.querySelector("h2").focus({ preventScroll: true });
}

// Puts a dish on the screen. Each dish keeps the same card, so a comment you're
// halfway through typing isn't lost when you leave and come back.
function showDish(dish) {
  dish.card ??= createDishCard(dish);
  dish.updateHomeChoice(); // You may have added a recipe since.
  dishCard.replaceChildren(dish.card);
}

// Builds everything on a dish's screen.
function createDishCard(dish) {
  const card = document.createElement("div");
  const name = document.createElement("h2");
  name.id = "dish-heading";
  name.tabIndex = -1; // Lets us move the keyboard's place to the heading.
  name.textContent = dish.dish;

  addPhoto(card, dish.photo_path, dish.photoLink, `Photo of ${dish.dish}`);
  card.append(name);
  addLine(card, [dish.restaurant, dish.location].filter(Boolean).join(", "), "dish-facts");
  addLine(card, describeDetails(dish), "dish-facts");
  addLine(card, dish.notes, "notes");

  const homeChoice = createHomeChoice(dish);
  dish.updateHomeChoice = homeChoice.update;
  // After you rate it, check again whether you both loved it.
  const rating = createRating(dish, dish.dish, "ratings", "dish_id", homeChoice.update);
  card.append(rating, homeChoice.element, createEditDish(dish));
  return card;
}

// ---------- Editing a dish ----------

// Builds the "Edit this dish" part of a card. It has the same boxes as "Log a dish",
// already filled in. Either of you can edit a dish.
function createEditDish(dish) {
  const container = document.createElement("div");
  const area = document.createElement("details");
  const toggle = document.createElement("summary");
  const editForm = document.createElement("form");
  const saveButton = document.createElement("button");
  const status = document.createElement("p");

  area.className = "edit-dish";
  toggle.textContent = "Edit this dish";
  toggle.setAttribute("aria-label", `Edit this dish: ${dish.dish}`);
  status.className = "edit-status";
  status.setAttribute("role", "status");
  saveButton.type = "submit";
  saveButton.textContent = "Save changes";

  const money = { type: "number", min: 0, max: 999999.99, step: 0.01, inputMode: "decimal" };
  const shortText = { type: "text", maxLength: 100, autocomplete: "off" };

  const photo = createField(
    "input",
    `edit-photo-${dish.id}`,
    dish.photo_path ? "Swap the photo" : "Add a photo",
    { type: "file", accept: "image/*" }
  );
  const name = createField("input", `edit-name-${dish.id}`, "Dish name (required)", {
    ...shortText,
    pattern: ".*\\S.*", // At least one character that isn't a space.
    title: "Enter the dish's name",
    required: true,
    value: dish.dish,
  });
  const restaurant = createField("input", `edit-restaurant-${dish.id}`, "Restaurant", {
    ...shortText,
    value: dish.restaurant ?? "",
  });
  const location = createField("input", `edit-location-${dish.id}`, "Location", {
    ...shortText,
    value: dish.location ?? "",
  });
  const date = createField("input", `edit-date-${dish.id}`, "Date you ate it", {
    type: "date",
    max: getToday(),
    value: dish.eaten_on ?? "",
  });
  const price = createField("input", `edit-price-${dish.id}`, "Price (CAD)", {
    ...money,
    value: dish.price_cad ?? "",
  });
  const tip = createField("input", `edit-tip-${dish.id}`, "Tip (CAD)", {
    ...money,
    value: dish.tip_cad ?? "",
  });
  const servings = createField("input", `edit-servings-${dish.id}`, "Servings this price covered", {
    type: "number",
    min: 1,
    max: 99,
    step: 1,
    inputMode: "numeric",
    value: dish.servings ?? "",
  });
  const notes = createField("textarea", `edit-notes-${dish.id}`, "Notes", {
    rows: 3,
    maxLength: 1000,
    value: dish.notes ?? "",
  });

  for (const field of [photo, name, restaurant, location, date, price, tip, servings, notes]) {
    editForm.append(field.label, field.input);
  }
  editForm.append(saveButton);
  area.append(toggle, editForm);

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    status.textContent = "Saving…";

    const changes = {
      dish: getText(name.input),
      restaurant: getText(restaurant.input),
      location: getText(location.input),
      eaten_on: getText(date.input),
      price_cad: getNumber(price.input),
      tip_cad: getNumber(tip.input),
      servings: getNumber(servings.input),
      notes: getText(notes.input),
    };
    const photoFile = photo.input.files[0];

    try {
      // Without a new photo, the old one stays.
      if (photoFile) changes.photo_path = await uploadPhoto(photoFile);
    } catch (error) {
      status.textContent = error.message;
      saveButton.disabled = false;
      return;
    }

    // ".select().single()" makes sure a dish really was changed.
    const { error } = await database
      .from("dishes")
      .update(changes)
      .eq("id", dish.id)
      .select("id")
      .single();

    saveButton.disabled = false;

    if (error) {
      status.textContent = "That didn't save. What you typed is still here, so check your connection and try again.";
      return;
    }

    lastUpload = { file: null, path: null };
    area.open = false;

    // A new date can move the dish, and its name shows in other places, so load everything again.
    await showDishes();

    // Signed out or moved to another screen while it saved? Then stay there.
    if (dishScreen.hidden) return;

    // Loading makes a new copy of the dish, so show that one and bring people back to it.
    showDish(allDishes.find((each) => each.id === dish.id));
    dishCard.querySelector(".edit-status").textContent = "Changes saved.";
    dishCard.querySelector(".edit-dish summary").focus();
  });

  container.append(area, status);
  return container;
}

// ---------- Ratings ----------

function getMyRating(item) {
  return item.ratings.find((rating) => rating.user_id === currentUserId);
}

function getPartnerRating(item) {
  return item.ratings.find((rating) => rating.user_id !== currentUserId);
}

// Adds your picture, your partner's, or both above a number on the 1 to 5 scale.
function addRatingNames(element, item, score) {
  const isMine = score === getMyRating(item)?.score;
  const isPartners = score === getPartnerRating(item)?.score;
  if (!isMine && !isPartners) return;

  const pictures = document.createElement("div");
  pictures.className = "scale-pictures";
  if (isMine) pictures.append(createPicture(me));
  if (isPartners) pictures.append(createPicture(partner));
  element.append(pictures);

  const name = isMine ? "You" : partner.name ?? "Partner";
  addLine(element, isMine && isPartners ? "Both" : name, "scale-name");
}

// Adds both comments, and says if someone still has to rate it.
function addRatingNotes(element, item) {
  const myRating = getMyRating(item);
  const partnerRating = getPartnerRating(item);

  addComment(element, me, "You", myRating?.comment);
  addComment(element, partner, partner.name ?? "Your partner", partnerRating?.comment);
  if (!myRating) {
    addLine(element, partnerRating ? "Your turn to rate this one" : "Not rated yet", "still-to-rate");
  } else if (!partnerRating) {
    addLine(element, `Waiting on ${partner.name ?? "your partner"}`, "still-to-rate waiting-on-partner");
  }
}

// Adds a comment with the picture and name of the person who wrote it.
function addComment(element, person, name, comment) {
  if (!comment) return;
  const row = document.createElement("div");
  const text = document.createElement("p");
  const author = document.createElement("strong");
  row.className = "comment";
  author.textContent = name;
  text.append(author, ` “${comment}”`);
  row.append(createPicture(person), text);
  element.append(row);
}

// Builds the rating part of a card: five buttons, both ratings, and your comment.
// "item" is a dish or a homemade meal. "table" is where its ratings are kept,
// and "idColumn" is the column there that says what was rated.
function createRating(item, name, table, idColumn, onRatingChange = () => {}) {
  let myRating = getMyRating(item);
  const partnerRating = getPartnerRating(item);
  let isSaving = false;

  const container = document.createElement("div");
  const label = document.createElement("p");
  const buttons = document.createElement("div");
  const notes = document.createElement("div");
  const status = document.createElement("p");

  label.className = "rating-label";
  label.textContent = "Tap your rating, from 1 (not for me) to 5 (loved it)";

  // Tells screen readers that these buttons belong together, to what, and your partner's rating.
  buttons.className = "rating-buttons";
  buttons.setAttribute("role", "group");
  buttons.setAttribute(
    "aria-label",
    `Your rating for ${name}. ${partner.name ?? "Your partner"}: ${partnerRating?.score ?? "not rated yet"}.`
  );

  // Screen readers announce this line when it changes.
  status.setAttribute("role", "status");

  // <details> is the browser's own open-and-close element. It works with a keyboard.
  const commentArea = document.createElement("details");
  const commentToggle = document.createElement("summary");
  const commentForm = document.createElement("form");
  const commentLabel = document.createElement("label");
  const commentInput = document.createElement("input");
  const commentButton = document.createElement("button");

  commentInput.id = `comment-${item.id}`;
  commentInput.type = "text";
  commentInput.maxLength = 200;
  commentInput.autocomplete = "off";
  commentInput.value = myRating?.comment ?? "";
  commentLabel.htmlFor = commentInput.id;
  commentLabel.textContent = `Your comment on ${name}`;
  commentButton.type = "submit";
  commentButton.className = "secondary";
  commentButton.textContent = "Save comment";

  commentForm.append(commentLabel, commentInput, commentButton);
  commentArea.append(commentToggle, commentForm);

  function showRating() {
    [...buttons.children].forEach((step, index) => {
      const score = index + 1;
      const [names, button] = step.children;
      names.replaceChildren();
      addRatingNames(names, item, score);
      button.setAttribute("aria-pressed", score === myRating?.score);
    });
    notes.replaceChildren();
    addRatingNotes(notes, item);

    // A comment goes with a rating, so you rate it first.
    commentArea.hidden = !myRating;
    commentToggle.textContent = myRating?.comment ? "Edit your comment" : "Add a comment";
  }

  async function saveRating(score) {
    if (isSaving) return; // Wait for the last tap to finish saving.
    isSaving = true;
    status.textContent = "Saving…";

    // "Upsert" adds your rating, or updates it if you already have one.
    const { error } = await database
      .from(table)
      .upsert({ [idColumn]: item.id, score }, { onConflict: `${idColumn},user_id` });

    isSaving = false;

    if (error) {
      status.textContent = "That rating didn't save. Check your connection and try again.";
      return;
    }

    // Keeps your comment and changes the score.
    myRating = { ...myRating, user_id: currentUserId, score };
    item.ratings = partnerRating ? [myRating, partnerRating] : [myRating];
    status.textContent = "Rating saved.";
    showRating();
    onRatingChange();
  }

  commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSaving) return;
    isSaving = true;
    status.textContent = "Saving…";

    // Saving an empty box removes your comment.
    const comment = commentInput.value.trim() || null;
    const { error } = await database
      .from(table)
      .update({ comment })
      .eq(idColumn, item.id)
      .eq("user_id", currentUserId);

    isSaving = false;

    if (error) {
      status.textContent = "That comment didn't save. It's still in the box, so check your connection and try again.";
      return;
    }

    myRating = { ...myRating, comment };
    item.ratings = partnerRating ? [myRating, partnerRating] : [myRating]; // So the Journal shows it too.
    status.textContent = comment ? "Comment saved." : "Comment removed.";
    showRating();
    commentArea.open = false;
    commentToggle.focus(); // The form just closed, so keep keyboard users in place.
  });

  for (let score = 1; score <= 5; score++) {
    const step = document.createElement("div");
    const names = document.createElement("div");
    const button = document.createElement("button");
    names.setAttribute("aria-hidden", "true"); // Screen readers hear this from the group's label.
    button.type = "button";
    button.textContent = score;
    button.setAttribute("aria-label", `${score} out of 5`);
    button.addEventListener("click", () => saveRating(score));
    step.append(names, button);
    buttons.append(step);
  }

  showRating();
  container.append(label, buttons, notes, commentArea, status);
  return container;
}

// ---------- Make it at home ----------

const LOVED_IT = 4; // A rating of 4 or 5 counts as loving a dish.

function bothLovedIt(dish) {
  return dish.ratings.length === 2 && dish.ratings.every((rating) => rating.score >= LOVED_IT);
}

// Lists the dishes you've saved, with the newest at the top.
function showHomeList() {
  const savedDishes = allDishes
    .filter((dish) => dish.saved_dishes)
    .sort((a, b) => b.saved_dishes.created_at.localeCompare(a.saved_dishes.created_at));

  homeEmpty.hidden = savedDishes.length > 0;
  homeIntro.hidden = savedDishes.length === 0;

  homeList.replaceChildren(
    ...savedDishes.map((dish) => {
      const item = document.createElement("li");
      const row = createDishRow(dish, dish.dish, () => openRecipe(dish));
      row.dataset.dish = dish.id; // So "Back" can find it again.
      row.lastChild.append(
        hasRecipe(dish)
          ? createSpan("Recipe ready", "recipe-ready")
          : createSpan("Needs a recipe", "needs-recipe")
      );
      item.append(row);
      return item;
    })
  );
}

function hasRecipe(dish) {
  return Boolean(dish.recipe_url || dish.ingredients || dish.steps);
}

function createSpan(text, className) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

// Builds a wide button for a dish: its photo and date, a title, and where you had it.
function createDishRow(dish, title, onClick) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "dish-row";
  row.addEventListener("click", onClick);

  const picture = document.createElement("span");
  picture.className = "dish-row-picture";
  const image = document.createElement("img");
  image.src = dish.photoLink ?? getDrawing(dish.dish, false);
  image.alt = ""; // The words beside it say what it is.
  picture.append(image);
  if (dish.eaten_on) picture.append(createSpan(dish.eaten_on, "dish-row-date"));

  const words = document.createElement("span");
  const name = document.createElement("strong");
  name.textContent = title;
  words.append(name);
  if (dish.restaurant) words.append(createSpan(`First had at ${dish.restaurant}`, "dish-row-place"));

  row.append(picture, words);
  return row;
}

// ---------- The recipe screen ----------

// Opens a dish's recipe. "itemId" is what you tapped in the Journal, if you came from there.
// "show" can bring people to one part of the recipe, like a homemade version.
function openRecipe(dish, { itemId, show } = {}) {
  // Came here from this recipe? Then go back, so the steps don't pile up.
  if (placesBefore.at(-1)?.screen === "recipe") {
    afterReturn = show;
    history.back();
    return;
  }
  openedDishId = dish.id;
  showRecipe(dish);
  openScreen("recipe", itemId);
  if (show) show();
  else recipeHeading.focus({ preventScroll: true });
}

// Brings people to one homemade version on the recipe screen.
function goToMeal(meal) {
  meal.item.focus({ preventScroll: true });
  meal.item.scrollIntoView();
}

// Puts a recipe on the screen. Each dish keeps the same card, so a recipe you're
// halfway through typing isn't lost when you leave and come back.
function showRecipe(dish) {
  recipeHeading.textContent = dish.dish;
  dish.recipeCard ??= createRecipeCard(dish);
  dish.updateVersions();
  recipeCard.replaceChildren(dish.recipeCard);
  compareCard.replaceChildren(); // Both can have a box for the same comment, so keep only one.
}

// Tidies pasted text: one thing per line, with no blank lines or extra spaces.
function tidyLines(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

// Tidies steps too, and takes off any numbers you typed, because the page adds its own.
function tidySteps(text) {
  return tidyLines(text.replace(/^\s*\d+[.)]\s+/gm, ""));
}

// Fills a list with one item per line of text.
function showLines(list, text) {
  const lines = text ? text.split("\n") : [];
  list.replaceChildren(
    ...lines.map((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      return item;
    })
  );
}

// The top of a restaurant dish's recipe: a button back to the original.
function createOriginalRow(dish) {
  const row = createDishRow(dish, "The original", () => openDish(dish));
  row.lastChild.append(
    createSpan(bothLovedIt(dish) ? "You both loved it" : "See how you rated it", "recipe-ready")
  );
  return row;
}

// The top of your own recipe: its photo, or a drawing if it has none.
function createOwnRecipeTop(dish) {
  const top = document.createElement("div");
  top.className = "own-recipe";
  addDishPicture(top, dish, `Photo of ${dish.dish}`, getDrawing(dish.dish, true));
  addLine(top, "Our recipe", "recipe-ready");
  return top;
}

// Builds everything on a dish's recipe screen: the recipe, then each time you made it.
function createRecipeCard(dish) {
  const card = document.createElement("div");

  const top = dish.is_own_recipe ? createOwnRecipeTop(dish) : createOriginalRow(dish);

  const recipeLink = document.createElement("a");
  recipeLink.className = "recipe-link";
  recipeLink.target = "_blank";
  recipeLink.rel = "noopener noreferrer"; // The recipe site can't see or control this page.
  recipeLink.textContent = "Open the recipe (new tab)";

  const ingredientsArea = document.createElement("div");
  const ingredientsTop = document.createElement("div");
  const ingredientsHeading = document.createElement("h3");
  const ingredientsList = document.createElement("ul");
  const copyButton = document.createElement("button");
  ingredientsTop.className = "ingredients-top";
  ingredientsHeading.textContent = "Ingredients";
  ingredientsList.className = "ingredients";
  copyButton.type = "button";
  copyButton.className = "secondary";
  copyButton.textContent = "Copy list";
  copyButton.setAttribute("aria-label", "Copy list of ingredients");
  ingredientsTop.append(ingredientsHeading, copyButton);
  ingredientsArea.append(ingredientsTop, ingredientsList);

  const stepsArea = document.createElement("div");
  const stepsHeading = document.createElement("h3");
  const stepsList = document.createElement("ol");
  stepsHeading.className = "steps-heading";
  stepsHeading.textContent = "Steps";
  stepsList.className = "steps";
  stepsArea.append(stepsHeading, stepsList);

  const status = document.createElement("p");
  status.setAttribute("role", "status");

  // The form for adding or changing the recipe. Your own recipes can change their name and photo too.
  const editArea = document.createElement("details");
  const editToggle = document.createElement("summary");
  const editForm = document.createElement("form");
  const urlLabel = document.createElement("label");
  const urlInput = document.createElement("input");
  const ingredientsLabel = document.createElement("label");
  const ingredientsInput = document.createElement("textarea");
  const saveButton = document.createElement("button");
  const steps = createField("textarea", `steps-${dish.id}`, "Steps, one per line", {
    rows: 6,
    maxLength: 10000,
    value: dish.steps ?? "",
  });
  const name = createField("input", `recipe-name-${dish.id}`, "Recipe name (required)", {
    type: "text",
    maxLength: 100,
    autocomplete: "off",
    pattern: ".*\\S.*", // At least one character that isn't a space.
    title: "Enter the recipe's name",
    required: true,
    value: dish.dish,
  });
  const photo = createField(
    "input",
    `recipe-photo-${dish.id}`,
    dish.photo_path ? "Swap the photo" : "Add a photo",
    { type: "file", accept: "image/*" }
  );

  urlInput.id = `recipe-link-${dish.id}`;
  urlInput.type = "url";
  urlInput.pattern = "[Hh][Tt][Tt][Pp][Ss]?://.+";
  urlInput.title = "Paste the full link, starting with https://";
  urlInput.maxLength = 2000;
  urlInput.autocomplete = "off";
  urlInput.value = dish.recipe_url ?? "";
  urlLabel.htmlFor = urlInput.id;
  urlLabel.textContent = "Recipe link";

  ingredientsInput.id = `ingredients-${dish.id}`;
  ingredientsInput.rows = 6;
  ingredientsInput.maxLength = 5000;
  ingredientsInput.value = dish.ingredients ?? "";
  ingredientsLabel.htmlFor = ingredientsInput.id;
  ingredientsLabel.textContent = "Ingredients, one per line";

  saveButton.type = "submit";
  saveButton.className = "secondary";
  saveButton.textContent = "Save recipe";

  if (dish.is_own_recipe) editForm.append(name.label, name.input, photo.label, photo.input);
  editForm.append(ingredientsLabel, ingredientsInput, steps.label, steps.input);
  editForm.append(urlLabel, urlInput, saveButton);
  editArea.append(editToggle, editForm);

  function update() {
    recipeLink.hidden = !dish.recipe_url;
    if (dish.recipe_url) recipeLink.href = dish.recipe_url;

    ingredientsArea.hidden = !dish.ingredients;
    showLines(ingredientsList, dish.ingredients);
    stepsArea.hidden = !dish.steps;
    showLines(stepsList, dish.steps);

    editToggle.textContent = hasRecipe(dish) || dish.is_own_recipe ? "Edit the recipe" : "Add a recipe";
  }

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(dish.ingredients);
      status.textContent = "Copied. Paste it into your notes app.";
    } catch {
      status.textContent = "Copying didn't work. You can select the ingredients above and copy them.";
    }
  });

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    status.textContent = "Saving…";

    // Empty boxes are saved as null, so clearing one removes it.
    const recipe = {
      recipe_url: getText(urlInput),
      ingredients: tidyLines(ingredientsInput.value) || null,
      steps: tidySteps(steps.input.value) || null,
    };

    if (dish.is_own_recipe) {
      recipe.dish = getText(name.input);
      const photoFile = photo.input.files[0];
      try {
        // Without a new photo, the old one stays.
        if (photoFile) recipe.photo_path = await uploadPhoto(photoFile);
      } catch (error) {
        status.textContent = error.message;
        saveButton.disabled = false;
        return;
      }
    }

    const { error } = await database.from("dishes").update(recipe).eq("id", dish.id);

    saveButton.disabled = false;

    if (error) {
      status.textContent = "That recipe didn't save. It's still in the boxes, so check your connection and try again.";
      return;
    }

    Object.assign(dish, recipe); // Updates our copy of the dish to match.

    if (dish.is_own_recipe) {
      lastUpload = { file: null, path: null };
      await showEditedRecipe(dish);
      return;
    }

    ingredientsInput.value = recipe.ingredients ?? "";
    steps.input.value = recipe.steps ?? "";
    status.textContent = "Recipe saved.";
    update();
    editArea.open = false;
    editToggle.focus(); // The form just closed, so keep keyboard users in place.
  });

  const madeButton = document.createElement("button");
  madeButton.type = "button";
  madeButton.addEventListener("click", () => openMadeForm(dish));

  // Each time you made it.
  const versions = document.createElement("div");
  const versionsHeading = document.createElement("h3");
  const versionsMessage = document.createElement("p");
  versionsHeading.className = "versions-heading";
  versionsHeading.tabIndex = -1; // Lets us move the keyboard's place here after you save one.
  versionsHeading.textContent = "Your versions";
  versionsMessage.className = "versions-message";
  versionsMessage.setAttribute("role", "status");

  const homeMeals = createHomeMeals(dish);
  versions.append(versionsHeading, versionsMessage);
  // Restaurant dishes have this on the compare screen instead.
  if (dish.is_own_recipe) versions.append(createMakeAgain(dish));
  versions.append(homeMeals.element);

  dish.updateVersions = () => {
    versions.hidden = dish.home_meals.length === 0;
    madeButton.textContent = dish.home_meals.length === 0 ? "We made it" : "We made it again";
    homeMeals.update();
  };

  update();
  editArea.className = "edit-recipe";
  status.className = "recipe-status";
  editArea.open = !hasRecipe(dish); // No recipe yet? Have the boxes ready.
  card.append(top, recipeLink, ingredientsArea, stepsArea, editArea, status, madeButton, versions);
  return card;
}

// Your own recipe's name and photo show in other places, so load everything again.
async function showEditedRecipe(dish) {
  dish.recipeCard = null; // Rebuild its screen, with the new name and photo.
  await showDishes();

  // Signed out or moved to another screen while it saved? Then stay there.
  if (currentScreen !== "recipe" || openedDishId !== dish.id) return;
  showRecipe(getOpenedDish());
  recipeCard.querySelector(".edit-recipe").open = false;
  recipeCard.querySelector(".recipe-status").textContent = "Recipe saved.";
  recipeCard.querySelector(".edit-recipe summary").focus();
}

// ---------- Adding your own recipe ----------

addRecipeButton.addEventListener("click", () => {
  openScreen("new-recipe");
  newRecipeHeading.focus({ preventScroll: true });
});

newRecipeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fields = newRecipeForm.elements;
  const newRecipe = {
    dish: getText(fields.dish),
    ingredients: tidyLines(fields.ingredients.value) || null,
    steps: tidySteps(fields.steps.value) || null,
    recipe_url: getText(fields.link),
    is_own_recipe: true, // Tells it apart from the dishes you ate out.
  };
  const photo = fields.photo.files[0];

  const button = newRecipeForm.querySelector("[type=submit]");
  button.disabled = true;
  newRecipeMessage.textContent = "Saving…";

  try {
    if (photo) newRecipe.photo_path = await uploadPhoto(photo);
  } catch (error) {
    newRecipeMessage.textContent = error.message;
    button.disabled = false;
    return;
  }

  const { data: saved, error } = await database
    .from("dishes")
    .insert(newRecipe)
    .select("id")
    .single();

  button.disabled = false;

  if (error) {
    newRecipeMessage.textContent =
      "That didn't save. What you typed is still here, so check your connection and try again.";
    return;
  }

  recipeFormParts.clear();
  newRecipeMessage.textContent = `Saved! ${newRecipe.dish} is in your cookbook.`;
  await showDishes();

  // Moved to another screen while it saved? Then stay there.
  const dish = allDishes.find((each) => each.id === saved.id);
  if (currentScreen === "cookbook") showCookbook();
  if (!dish || currentScreen !== "new-recipe") return;

  // The recipe takes the form's place, so "Back" goes to the Cookbook, not to an empty form.
  newRecipeMessage.textContent = "";
  openedDishId = dish.id;
  showRecipe(dish);
  showScreen("recipe");
  recipeCard.querySelector(".recipe-status").textContent = "Saved! It's in your cookbook.";
  recipeHeading.focus({ preventScroll: true });
});

// ---------- We made it ----------

// Makes a labelled form field. "settings" are its extras, like { type: "number", min: 0 }.
function createField(tag, id, labelText, settings) {
  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = labelText;

  const input = document.createElement(tag);
  input.id = id;
  Object.assign(input, settings);
  return { label, input };
}

// "2026-12-28 · $12.00 CAD · 4 servings", leaving out anything that's missing.
function describeHomeMeal(meal) {
  const details = [];
  if (meal.made_on) details.push(meal.made_on);
  if (meal.cost_cad !== null) details.push(`${formatPrice(meal.cost_cad)} to make`);
  if (meal.servings) details.push(formatServings(meal.servings));
  return details.join(" · ");
}

// Newest first. Meals without a date go last.
function sortHomeMeals(meals) {
  return [...meals].sort(
    (a, b) =>
      (b.made_on ?? "").localeCompare(a.made_on ?? "") || b.created_at.localeCompare(a.created_at)
  );
}

// Adds a photo, or a drawing if there isn't one.
function addDishPicture(element, item, photoDescription, drawing) {
  if (item.photo_path) {
    addPhoto(element, item.photo_path, item.photoLink, photoDescription);
    return;
  }
  const picture = document.createElement("img");
  picture.src = drawing;
  picture.alt = ""; // It's only a drawing, so screen readers can skip it.
  element.append(picture);
}

// Works out what you saved by cooking: the restaurant price plus tip, minus what yours cost.
// The restaurant cost is scaled to the number of servings you made, so it's a fair match.
// Gives back null if a cost or a number of servings is missing. No tip counts as $0.
function getSaving(dish, meal) {
  if (dish.price_cad === null || meal.cost_cad === null) return null;
  if (!dish.servings || !meal.servings) return null;

  const restaurantPerServing = (dish.price_cad + (dish.tip_cad ?? 0)) / dish.servings;
  // Work in whole cents, because computers can be slightly off with decimals.
  const restaurantCents = Math.round(restaurantPerServing * meal.servings * 100);
  const homeCents = Math.round(meal.cost_cad * 100);
  return { restaurantCost: restaurantCents / 100, amount: (restaurantCents - homeCents) / 100 };
}

// ---------- The compare screen ----------

// Opens the restaurant dish beside one of your versions.
function openCompare(dish, meal) {
  // Came here from this screen? Then go back, so the steps don't pile up.
  const place = placesBefore.at(-1);
  if (place?.screen === "compare") {
    place.mealId = meal.id; // You may have picked a different version.
    place.scroll = 0;
    history.back();
    return;
  }
  openedDishId = dish.id;
  openScreen("compare"); // Before changing the meal, so "Back" remembers the last one.
  showCompare(dish, meal.id);
  compareCard.querySelector("h2").focus({ preventScroll: true });
}

// Builds the screen fresh each time, so it includes anything you've just changed.
function showCompare(dish, mealId) {
  openedMealId = mealId;
  const meal = dish.home_meals.find((each) => each.id === mealId);

  const heading = document.createElement("h2");
  heading.id = "compare-heading";
  heading.tabIndex = -1; // Lets us move the keyboard's place to the heading.
  heading.textContent = `${dish.dish} came home`;

  const status = document.createElement("p");
  status.className = "compare-message";
  status.setAttribute("role", "status");

  const ratings = document.createElement("div");
  ratings.className = "compare-ratings";
  function showRatings() {
    ratings.replaceChildren(
      createCompareSide(dish.restaurant ?? "The original", dish),
      createCompareSide("Our version", meal)
    );
  }
  showRatings();

  recipeCard.replaceChildren(); // Both can have a box for the same comment, so keep only one.
  compareCard.replaceChildren(createCompareMap(dish, meal), heading, status, ratings);

  // Haven't rated your version yet? Then do it here.
  if (!getMyRating(meal)) {
    compareCard.append(
      createRating(meal, `your homemade ${dish.dish}`, "home_ratings", "home_meal_id", () => {
        meal.item = null; // Rebuild it on the recipe screen, with the new rating.
        showRatings();
      })
    );
  }

  const recipeButton = document.createElement("button");
  recipeButton.type = "button";
  recipeButton.className = "secondary";
  recipeButton.textContent = hasRecipe(dish) ? "Open the recipe" : "Add a recipe";
  recipeButton.addEventListener("click", () => openRecipe(dish));
  compareCard.append(createSaving(dish, meal), createMakeAgain(dish));

  // Came from the Cookbook? Then "Back" already takes you there.
  if (placesBefore.at(-1)?.screen !== "cookbook") {
    const cookbookButton = document.createElement("button");
    cookbookButton.type = "button";
    cookbookButton.textContent = "See it in your cookbook";
    cookbookButton.addEventListener("click", () => {
      openCookbook();
      cookbookHeading.focus({ preventScroll: true }); // This button has gone, so keep the keyboard's place.
    });
    compareCard.append(cookbookButton);
  }
  compareCard.append(recipeButton);
}

// The map at the top: the restaurant's dish on one side, and yours on the other.
function createCompareMap(dish, meal) {
  const map = document.createElement("div");
  map.className = "compare-map";
  map.append(
    createMapPicture(
      dish.photoLink ?? getDrawing(dish.dish, false),
      dish.photoLink ? `Photo of the original ${dish.dish}` : "",
      [dish.eaten_on, dish.restaurant ?? "the original"]
    ),
    createMapPicture(
      meal.photoLink ?? getDrawing(dish.dish, true),
      meal.photoLink ? `Photo of your homemade ${dish.dish}` : "",
      [meal.made_on, "our version"]
    )
  );
  return map;
}

function createMapPicture(link, description, caption) {
  const figure = document.createElement("figure");
  const picture = document.createElement("img");
  const words = document.createElement("figcaption");
  picture.src = link;
  picture.alt = description; // Empty for a drawing, so screen readers skip it.
  words.textContent = caption.filter(Boolean).join(", ");
  figure.append(picture, words);
  return figure;
}

// One side's name and both ratings.
function createCompareSide(title, item) {
  const side = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = title;
  side.append(heading, createScores(item));
  return side;
}

// Shows each person's picture with their score. The grid in the Cookbook uses it too.
function createScores(item) {
  const scores = document.createElement("span");
  scores.className = "scores";

  const people = [
    { person: me, name: "You", rating: getMyRating(item) },
    { person: partner, name: partner.name ?? "Your partner", rating: getPartnerRating(item) },
  ].filter(({ rating }) => rating);

  for (const { person, name, rating } of people) {
    const score = document.createElement("span");
    // Only screen readers get the name. On screen, the picture says who it is.
    score.append(createPicture(person), createSpan(`${name}: `, "visually-hidden"), String(rating.score));
    scores.append(score);
  }
  if (people.length === 0) scores.append(createSpan("Not rated yet", "still-to-rate"));
  return scores;
}

// Shows what you saved, with the two costs so you can check the sum.
function createSaving(dish, meal) {
  const box = document.createElement("div");
  const saving = getSaving(dish, meal);
  box.className = "saving";
  if (!saving) return createMissingCost(dish, meal);

  if (saving.amount > 0) {
    const amount = document.createElement("p");
    const number = document.createElement("strong");
    amount.className = "big-saving";
    const currency = document.createElement("small");
    currency.textContent = " CAD";
    number.append(`$${saving.amount.toFixed(2)}`, currency);
    amount.append(number, " saved by making it yourselves");
    box.append(amount);
  } else {
    box.classList.add("no-saving");
    addLine(
      box,
      saving.amount === 0
        ? "It cost the same as eating out, and you made it yourselves!"
        : `This one cost ${formatPrice(-saving.amount)} more at home. You still made it together.`,
      "saving-amount"
    );
  }

  const servings = formatServings(meal.servings);
  addCost(box, `${servings} out${dish.tip_cad ? ", with tip" : ""}`, saving.restaurantCost);
  addCost(box, `${servings} at home`, meal.cost_cad);
  return box;
}

function addCost(box, text, price) {
  const line = document.createElement("p");
  const amount = document.createElement("strong");
  line.className = "cost";
  amount.textContent = formatPrice(price);
  line.append(createSpan(text, ""), " ", amount);
  box.append(line);
}

// Can't work out the saving yet? Offers to add the number that's missing.
function createMissingCost(dish, meal) {
  const box = document.createElement("div");
  const button = document.createElement("button");
  box.className = "saving no-saving";
  button.type = "button";
  button.className = "secondary";

  if (meal.cost_cad === null || !meal.servings) {
    addLine(box, "Add your cost and servings to see what you saved.", "saving-amount");
    button.textContent = "Add your cost";
    button.addEventListener("click", () =>
      openRecipe(dish, {
        show: () => {
          goToMeal(meal);
          meal.item.querySelector(".edit-meal").open = true;
          const missing = meal.cost_cad === null ? "cost" : "servings";
          meal.item.querySelector(`[id^="made-${missing}"]`).focus();
        },
      })
    );
  } else {
    addLine(box, "Add the restaurant's price and servings to see what you saved.", "saving-amount");
    button.textContent = "Add the price";
    button.addEventListener("click", () => {
      openDish(dish);
      dishCard.querySelector(".edit-dish").open = true;
      const missing = dish.price_cad === null ? "price" : "servings";
      dishCard.querySelector(`[id^="edit-${missing}"]`).focus();
    });
  }
  box.append(button);
  return box;
}

// Builds the "We would make it again" tick box. It's shared, so either of you can change it.
function createMakeAgain(dish) {
  const container = document.createElement("div");
  const label = document.createElement("label");
  const box = document.createElement("input");
  const status = document.createElement("p");

  label.className = "checkbox";
  box.type = "checkbox";
  box.checked = Boolean(dish.make_again);
  label.append(box, "We would make it again");
  status.setAttribute("role", "status");

  box.addEventListener("change", async () => {
    const isMarked = box.checked;
    box.disabled = true; // Wait for this to finish saving before the next tap.
    status.textContent = "Saving…";

    // ignoreDuplicates: if your partner marked it a moment ago, that's fine too.
    const table = database.from("make_again");
    const { error } = isMarked
      ? await table.upsert({ dish_id: dish.id }, { onConflict: "dish_id", ignoreDuplicates: true })
      : await table.delete().eq("dish_id", dish.id);

    box.disabled = false;
    // A box that's turned off loses the keyboard's place, so put it back.
    if (document.activeElement === document.body) box.focus({ preventScroll: true });

    if (error) {
      box.checked = !isMarked; // Show what's really saved.
      status.textContent = "That didn't save. Check your connection and try again.";
      return;
    }

    dish.make_again = isMarked ? { created_at: new Date().toISOString() } : null;
    status.textContent = isMarked ? "Saved to your favourites to make again." : "Unmarked.";
  });

  container.append(label, status);
  return container;
}

// Makes the boxes for "Edit this version", already filled in.
function createMealFields(meal) {
  return {
    photo: createField("input", `made-photo-${meal.id}`, meal.photo_path ? "Swap the photo" : "Add a photo", {
      type: "file",
      accept: "image/*",
    }),
    date: createField("input", `made-date-${meal.id}`, "Date you made it", {
      type: "date",
      max: getToday(),
      value: meal.made_on ?? "",
    }),
    cost: createField("input", `made-cost-${meal.id}`, "What it cost to make (CAD)", {
      type: "number",
      min: 0,
      max: 999999.99,
      step: 0.01,
      inputMode: "decimal",
      value: meal.cost_cad ?? "",
    }),
    servings: createField("input", `made-servings-${meal.id}`, "Servings it made", {
      type: "number",
      min: 1,
      max: 99,
      step: 1,
      inputMode: "numeric",
      value: meal.servings ?? "",
    }),
    notes: createField("textarea", `made-notes-${meal.id}`, "Notes on your version", {
      rows: 3,
      maxLength: 1000,
      value: meal.notes ?? "",
    }),
  };
}

// Reads those boxes, ready to save. The photo is uploaded separately.
function readMealFields(fields) {
  return {
    made_on: getText(fields.date.input),
    cost_cad: getNumber(fields.cost.input),
    servings: getNumber(fields.servings.input),
    notes: getText(fields.notes.input),
  };
}

// Builds the "Edit this version" part of a homemade meal. Either of you can edit it.
// "onEdit" runs once the changes are saved.
function createEditMeal(name, meal, onEdit) {
  const container = document.createElement("div");
  const area = document.createElement("details");
  const toggle = document.createElement("summary");
  const editForm = document.createElement("form");
  const saveButton = document.createElement("button");
  const status = document.createElement("p");

  area.className = "edit-meal";
  toggle.textContent = "Edit this version";
  toggle.setAttribute("aria-label", `Edit this version: ${name}`);
  status.className = "edit-status";
  status.setAttribute("role", "status");
  saveButton.type = "submit";
  saveButton.textContent = "Save changes";

  const fields = createMealFields(meal);
  for (const field of Object.values(fields)) {
    editForm.append(field.label, field.input);
  }
  editForm.append(saveButton);
  area.append(toggle, editForm);

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    status.textContent = "Saving…";

    const changes = readMealFields(fields);
    const photoFile = fields.photo.input.files[0];

    try {
      // Without a new photo, the old one stays.
      if (photoFile) changes.photo_path = await uploadPhoto(photoFile);
    } catch (error) {
      status.textContent = error.message;
      saveButton.disabled = false;
      return;
    }

    // ".select().single()" makes sure a meal really was changed.
    const { error } = await database
      .from("home_meals")
      .update(changes)
      .eq("id", meal.id)
      .select("id")
      .single();

    if (error) {
      status.textContent = "That didn't save. What you typed is still here, so check your connection and try again.";
      saveButton.disabled = false;
      return;
    }

    lastUpload = { file: null, path: null };
    Object.assign(meal, changes); // Updates our copy of the meal to match.
    if (photoFile) meal.photoLink = (await getPhotoLinks([meal])).get(meal.photo_path);
    onEdit(meal);
  });

  container.append(area, status);
  return container;
}

// Builds one homemade meal, with its photo, details, ratings and edit form.
function createHomeMealItem(dish, meal, onEdit) {
  const item = document.createElement("li");
  item.tabIndex = -1; // Lets us move the keyboard's place here from the Journal.
  const name = meal.made_on
    ? `your homemade ${dish.dish} from ${meal.made_on}`
    : `your homemade ${dish.dish}`;

  addPhoto(item, meal.photo_path, meal.photoLink, `Photo of ${name}`);
  addLine(item, "You made it!", "made-it");
  addLine(item, describeHomeMeal(meal));
  const saved = getSaving(dish, meal)?.amount;
  if (saved > 0) addLine(item, `You saved ${formatPrice(saved)}`, "recipe-ready");
  addLine(item, meal.notes, "notes");
  item.append(createRating(meal, name, "home_ratings", "home_meal_id"));

  // Your own recipe has no restaurant version to compare with.
  if (!dish.is_own_recipe) {
    const compareButton = document.createElement("button");
    compareButton.type = "button";
    compareButton.className = "secondary";
    compareButton.textContent = "Compare with the original";
    compareButton.addEventListener("click", () => openCompare(dish, meal));
    item.append(compareButton);
  }

  item.append(createEditMeal(name, meal, onEdit));
  return item;
}

// Builds the list of every time you've cooked a dish.
function createHomeMeals(dish) {
  const element = document.createElement("ul");
  element.className = "home-meals";
  element.setAttribute("aria-label", `Times you made ${dish.dish}`);

  function update() {
    // Each meal keeps the same item, so a comment you're halfway through typing isn't lost.
    for (const meal of dish.home_meals) {
      meal.item ??= createHomeMealItem(dish, meal, showEditedMeal);
    }
    element.replaceChildren(...sortHomeMeals(dish.home_meals).map((meal) => meal.item));
  }

  // Rebuilds one meal after it's edited, and brings people back to it.
  function showEditedMeal(meal) {
    meal.item = null;
    update(); // A new date can also move it up or down the list.
    meal.item.querySelector(".edit-status").textContent = "Changes saved.";
    meal.item.querySelector(".edit-meal summary").focus();
  }

  return { element, update };
}

// ---------- The "We made it" screen ----------

let madeDishId = null; // The dish the form is for.

function openMadeForm(dish) {
  // Keep what you typed if you come back to the same dish. Another dish starts empty.
  if (madeDishId !== dish.id) {
    madeDishId = dish.id;
    madeFormParts.clear();
    madeMessage.textContent = "";
  }
  madeDishName.textContent = dish.dish;
  // Your own recipe has no restaurant price, so there's nothing to compare.
  madeSavingHint.hidden = dish.is_own_recipe;
  madeSaveButton.textContent = dish.is_own_recipe ? "Save" : "Save and compare";
  madeFormParts.updateDays();
  madeFormParts.showPhoto();
  openScreen("made");
  madeHeading.focus({ preventScroll: true });
}

madeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fields = madeForm.elements;
  const dishId = madeDishId;
  const newMeal = {
    dish_id: dishId,
    made_on: madeFormParts.getChosenDay(),
    cost_cad: getNumber(fields.cost),
    servings: getNumber(fields.servings),
    notes: getText(fields.notes),
  };
  const photo = fields.photo.files[0];

  const button = madeForm.querySelector("[type=submit]");
  button.disabled = true;
  madeMessage.textContent = "Saving…";

  try {
    if (photo) newMeal.photo_path = await uploadPhoto(photo);
  } catch (error) {
    madeMessage.textContent = error.message;
    button.disabled = false;
    return;
  }

  // ".select().single()" gives back the saved meal, so we can show it straight away.
  const { data: meal, error } = await database
    .from("home_meals")
    .insert(newMeal)
    .select(HOME_MEAL_COLUMNS)
    .single();

  button.disabled = false;

  if (error) {
    madeMessage.textContent =
      "That didn't save. What you typed is still here, so check your connection and try again.";
    return;
  }

  meal.photoLink = (await getPhotoLinks([meal])).get(meal.photo_path);
  const dish = allDishes.find((each) => each.id === dishId);
  if (!dish) return; // You signed out while it saved.
  if (!dish.home_meals.some((each) => each.id === meal.id)) dish.home_meals.push(meal);

  // Opened the form for another dish while it saved? Then leave that one alone.
  if (madeDishId !== dishId) return;
  madeFormParts.clear();
  madeMessage.textContent = "";

  // Moved to another screen while it saved? Then stay there.
  if (currentScreen !== "made") return;

  // Your own recipe has nothing to compare with, so go back to it and rate it there.
  if (dish.is_own_recipe) {
    afterReturn = () => showNewVersion(dish);
    history.back();
    return;
  }

  // The compare screen takes the form's place, so "Back" goes to the recipe, not to an empty form.
  showCompare(dish, meal.id);
  showScreen("compare");
  compareCard.querySelector(".compare-message").textContent =
    "Saved! Nice work, chefs. How did it turn out?";
  compareCard.querySelector("h2").focus({ preventScroll: true });
});

// Shows the version of your own recipe that you just saved.
function showNewVersion(dish) {
  const card = dish.recipeCard;
  card.querySelector(".versions-message").textContent =
    "Saved! Nice work, chefs. How did it turn out? Add your rating below.";
  const heading = card.querySelector(".versions-heading");
  heading.focus({ preventScroll: true });
  heading.scrollIntoView();
}

// Builds the button that adds a dish to the list or takes it off, plus a line
// that celebrates when you both loved it.
function createHomeChoice(dish) {
  const element = document.createElement("div");
  const suggestion = document.createElement("p");
  const loved = document.createElement("strong");
  const nextStep = document.createElement("span");
  const openButton = document.createElement("button");
  const button = document.createElement("button");
  const status = document.createElement("p");
  let isSaving = false;

  element.className = "home-choice";
  suggestion.append(loved, nextStep);
  suggestion.setAttribute("role", "status"); // Announced when it appears.
  status.setAttribute("role", "status");
  button.type = "button";
  openButton.type = "button";
  openButton.addEventListener("click", () => openRecipe(dish));

  function update() {
    const isSaved = Boolean(dish.saved_dishes);
    const isLoved = bothLovedIt(dish);
    loved.textContent = isLoved ? "You both loved it. " : "";
    if (isSaved) nextStep.textContent = "It's on your To make list.";
    else nextStep.textContent = isLoved ? "Want to make it yourselves?" : "";

    element.classList.toggle("highlight", isLoved || isSaved);
    openButton.hidden = !isSaved;
    openButton.textContent = hasRecipe(dish) ? "Go to the recipe" : "Add a recipe";
    // The solid green button is for the next step we suggest.
    button.className = isLoved && !isSaved ? "" : "secondary";
    button.textContent = isSaved ? "Take it off the list" : "Make it at home";
    // Adds the dish name for screen readers.
    button.setAttribute("aria-label", `${button.textContent}: ${dish.dish}`);
  }

  button.addEventListener("click", async () => {
    if (isSaving) return;
    isSaving = true;
    status.textContent = "Saving…";

    const isSaved = Boolean(dish.saved_dishes);
    const table = database.from("saved_dishes");

    // ignoreDuplicates: if your partner saved it a moment ago, that's fine too.
    const { error } = isSaved
      ? await table.delete().eq("dish_id", dish.id)
      : await table.upsert({ dish_id: dish.id }, { onConflict: "dish_id", ignoreDuplicates: true });

    isSaving = false;

    if (error) {
      status.textContent = "That didn't save. Check your connection and try again.";
      return;
    }

    dish.saved_dishes = isSaved ? null : { created_at: new Date().toISOString() };
    status.textContent = isSaved ? "Taken off your list." : "Added to your To make list.";
    update();
    showHomeList();
  });

  update();
  element.append(suggestion, openButton, button, status);
  return { element, update };
}

// ---------- Screens ----------

let currentScreen = null; // The name of the screen you're on.

// Shows one screen and hides the others.
// "name" is one of the names below, or null to hide them all.
function showScreen(name) {
  const allScreens = [
    { name: "journal", screen: journalScreen, button: showJournalButton },
    { name: "log", screen: logScreen, button: showLogButton },
    // These six have no tab. You open them from another screen.
    { name: "dish", screen: dishScreen },
    { name: "recipe", screen: recipeScreen },
    { name: "made", screen: madeScreen },
    { name: "compare", screen: compareScreen },
    { name: "new-recipe", screen: newRecipeScreen },
    { name: "invite", screen: inviteScreen },
    { name: "to-make", screen: toMakeScreen, button: showToMakeButton },
    { name: "cookbook", screen: cookbookScreen, button: showCookbookButton },
    { name: "account", screen: accountScreen, button: showAccountButton },
  ];

  for (const each of allScreens) {
    const isOpen = each.name === name;
    each.screen.hidden = !isOpen;
    // Tells screen readers which screen you're on. The styles use it too.
    each.button?.setAttribute("aria-current", isOpen ? "page" : "false");
  }

  currentScreen = name;
  // Screens with their own back button don't need the header.
  pageHeader.hidden = ["dish", "recipe", "made", "compare", "new-recipe", "invite"].includes(name);

  window.scrollTo(0, 0); // Start each screen at the top.
}

showJournalButton.addEventListener("click", () => {
  forgetPlaces();
  showJournal(); // Rebuilt each time, so it includes anything you've just added.
  showScreen("journal");
});

showLogButton.addEventListener("click", () => {
  forgetPlaces();
  logFormParts.updateDays();
  showScreen("log");
});

showToMakeButton.addEventListener("click", () => {
  forgetPlaces();
  showHomeList();
  showScreen("to-make");
});

showAccountButton.addEventListener("click", () => showScreen("account"));

function openCookbook() {
  forgetPlaces();
  showCookbook();
  showScreen("cookbook");
}

showCookbookButton.addEventListener("click", openCookbook);

// ---------- Drawings ----------

// Which drawing to use when a dish has no photo, going by words in its name.
// The first match wins. The files are in the images folder.
const DRAWINGS = [
  { drawing: "noodles", words: ["ramen", "noodle", "noodles", "pho", "udon", "soba", "laksa"] },
  { drawing: "tacos", words: ["taco", "tacos"] },
  { drawing: "pizza", words: ["pizza", "margherita"] },
  { drawing: "burger", words: ["burger", "burgers", "cheeseburger", "hamburger"] },
  { drawing: "pancakes", words: ["pancake", "pancakes"] },
  { drawing: "eggs", words: ["shakshuka"] },
  { drawing: "curry", words: ["curry", "butter chicken", "tikka", "masala", "korma", "vindaloo"] },
  { drawing: "pasta", words: ["pasta", "spaghetti", "linguine", "fettuccine", "carbonara", "cacio e pepe"] },
];

// Picks the drawing for a dish. No match? A plate when you ate out, a pot when you cooked.
function getDrawing(name, atHome) {
  // Spaces around each word, so "pho" doesn't match "phone".
  const words = ` ${name.toLowerCase().replace(/[^\p{L}]+/gu, " ")} `;
  const match = DRAWINGS.find((option) => option.words.some((word) => words.includes(` ${word} `)));

  let drawing = match?.drawing ?? (atHome ? "home" : "restaurant");
  if (drawing === "curry" && atHome) drawing = "curry-at-home";
  return `images/${drawing}.svg`;
}

// ---------- Journal ----------

let journalMonth = getToday().slice(0, 7); // The month on screen, like "2026-12".

// Lists everything you ate: dishes eaten out, and each time you cooked.
function getEntries() {
  const entries = [];
  for (const dish of allDishes) {
    // Your own recipe isn't a meal until you cook it.
    if (!dish.is_own_recipe) {
      const place = [dish.restaurant, dish.location].filter(Boolean).join(", ") || "Eaten out";
      entries.push({ date: dish.eaten_on, name: dish.dish, place, atHome: false, item: dish, dish });
    }

    for (const meal of dish.home_meals) {
      entries.push({
        date: meal.made_on,
        name: dish.dish,
        place: "Made at home",
        atHome: true,
        item: meal,
        dish,
        saved: getSaving(dish, meal)?.amount ?? 0,
      });
    }
  }
  return entries;
}

// "7 meals · $48.40 CAD saved". The saving only shows when there is one.
function describeMonth(entries) {
  if (entries.length === 0) return "";
  const meals = entries.length === 1 ? "1 meal" : `${entries.length} meals`;
  const saved = entries.reduce((total, entry) => total + (entry.saved ?? 0), 0);
  return saved > 0 ? `${meals} · ${formatPrice(saved)} saved` : meals;
}

// "2026-12" becomes "December 2026".
function formatMonth(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  // JavaScript counts months from 0, so December is 11.
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("en-CA", { month: "long", year: "numeric" });
}

// Draws the month, then opens the latest day you ate something.
// Coming back from a dish? "itemId" opens the one you were looking at instead.
function showJournal(itemId) {
  const [year, monthNumber] = journalMonth.split("-").map(Number);
  const blankDays = new Date(year, monthNumber - 1, 1).getDay(); // Sunday is 0.
  const daysInMonth = new Date(year, monthNumber, 0).getDate(); // Day 0 means "the last day of the month before".
  const allEntries = getEntries();
  const entries = allEntries.filter((entry) => entry.date?.startsWith(journalMonth));

  monthHeading.textContent = formatMonth(journalMonth);
  monthSummary.textContent = describeMonth(entries);
  nextMonthButton.disabled = journalMonth >= getToday().slice(0, 7); // Nothing to see in the future.

  // Start with empty boxes, so the 1st lands under the right weekday.
  const cells = [];
  for (let blank = 0; blank < blankDays; blank++) cells.push(document.createElement("td"));
  for (let day = 1; day <= daysInMonth; day++) {
    const date = `${journalMonth}-${String(day).padStart(2, "0")}`;
    cells.push(createCalendarDay(day, date, entries.filter((entry) => entry.date === date)));
  }
  while (cells.length % 7 !== 0) cells.push(document.createElement("td"));

  // Split the boxes into weeks of seven.
  calendarDays.replaceChildren();
  for (let start = 0; start < cells.length; start += 7) {
    const week = document.createElement("tr");
    week.append(...cells.slice(start, start + 7));
    calendarDays.append(week);
  }

  const opened = entries.find((entry) => entry.item.id === itemId);
  const date = opened?.date ?? entries.map((entry) => entry.date).sort().at(-1);
  if (date) {
    showDay(date, entries.filter((entry) => entry.date === date), opened);
  } else {
    showEmptyMonth();
  }
  showNoDateList(allEntries);
}

// Builds one box on the calendar. Days you ate something are buttons.
function createCalendarDay(day, date, entries) {
  const cell = document.createElement("td");
  const number = document.createElement("span");
  number.className = "day-number";
  number.textContent = day;
  if (date === getToday()) cell.setAttribute("aria-current", "date");

  if (entries.length === 0) {
    cell.append(number);
    return cell;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.date = date;
  button.setAttribute("aria-pressed", "false");

  // What screen readers say, like "19, 2 dishes: Ramen, Tacos".
  const names = entries.map((entry) => entry.name).join(", ");
  button.setAttribute(
    "aria-label",
    entries.length === 1 ? `${day}: ${names}` : `${day}, ${entries.length} dishes: ${names}`
  );

  // Use the first dish with a photo. No photos that day? Show a drawing instead.
  const withPhoto = entries.find((entry) => entry.item.photoLink);
  const picture = document.createElement("img");
  picture.src = withPhoto?.item.photoLink ?? getDrawing(entries[0].name, entries[0].atHome);
  picture.alt = ""; // The button's label already says what it is.
  button.append(picture, number);

  if (entries.length > 1) {
    const count = document.createElement("span");
    count.className = "day-count";
    count.textContent = `×${entries.length}`;
    button.append(count);
  }

  button.addEventListener("click", () => showDay(date, entries));
  cell.append(button);
  return cell;
}

// Shows a day under the calendar. With more than one dish, it adds a button for each.
function showDay(date, entries, opened = entries[0]) {
  for (const button of calendarDays.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.date === date);
  }
  logFirstDishButton.hidden = true;
  dayDishes.hidden = entries.length === 1;

  function pick(chosen) {
    entries.forEach((entry, index) => {
      dayDishes.children[index].setAttribute("aria-pressed", entry === chosen);
    });
    showEntry(chosen);
  }

  dayDishes.replaceChildren(
    ...entries.map((entry) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      // Round for a restaurant, square for home.
      const drawing = document.createElement("img");
      drawing.className = entry.atHome ? "drawing at-home" : "drawing";
      drawing.src = getDrawing(entry.name, entry.atHome);
      drawing.alt = "";
      button.append(drawing, entry.name);
      // The same dish can be there twice, so say where you had it too.
      button.setAttribute("aria-label", `${entry.name}, ${entry.place}`);
      button.addEventListener("click", () => pick(entry));
      return button;
    })
  );
  pick(opened);
}

// Shows one dish: its name, what you saved, both ratings and its photo.
function showEntry(entry) {
  const { item, name, place, date, saved } = entry;
  dayDetails.replaceChildren();

  const top = document.createElement("div");
  top.className = "day-top";
  const title = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = name;
  title.append(heading);
  addLine(title, `${place} · ${date}`, "day-place");
  top.append(title);

  if (saved > 0) {
    const saving = document.createElement("p");
    const amount = document.createElement("strong");
    saving.className = "day-saved";
    amount.textContent = `$${saved.toFixed(2)}`;
    saving.append(amount, " CAD saved");
    top.append(saving);
  }

  dayDetails.append(top, createRatingScale(item));

  addRatingNotes(dayDetails, item);

  addPhoto(dayDetails, item.photo_path, item.photoLink, `Photo of ${name}`);

  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "secondary";
  openButton.textContent = getMyRating(item) ? "Open this dish" : "Rate this dish";
  openButton.addEventListener("click", () => openEntry(entry));
  dayDetails.append(openButton);
}

// Draws the numbers 1 to 5, with your pictures above the ones you each chose.
function createRatingScale(item) {
  const myScore = getMyRating(item)?.score;
  const partnerScore = getPartnerRating(item)?.score;

  const scale = document.createElement("div");
  scale.className = "rating-scale";
  // Screen readers say this one sentence instead of reading out every number.
  scale.setAttribute("role", "img");
  scale.setAttribute(
    "aria-label",
    `Ratings out of 5. You: ${myScore ?? "not rated yet"}. ${partner.name ?? "Your partner"}: ${partnerScore ?? "not rated yet"}.`
  );

  for (let score = 1; score <= 5; score++) {
    const step = document.createElement("div");
    addRatingNames(step, item, score);
    const isChosen = score === myScore || score === partnerScore;
    addLine(step, String(score), isChosen ? "scale-number chosen" : "scale-number");
    scale.append(step);
  }
  return scale;
}

// Opens what you tapped: a restaurant dish, or the recipe with the version you made.
function openEntry({ item, dish }) {
  if (item === dish) openDish(dish, item.id);
  else openRecipe(dish, { itemId: item.id, show: () => goToMeal(item) });
}

// Lists what can't go on the calendar yet. It stays hidden when everything has a date.
function showNoDateList(allEntries) {
  const entries = allEntries.filter(({ date }) => !date);
  noDate.hidden = entries.length === 0;
  noDateCount.textContent = entries.length;

  noDateList.replaceChildren(
    ...entries.map((entry) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      const name = document.createElement("strong");
      button.type = "button";
      name.textContent = entry.name;
      button.append(name, " ", entry.place);
      button.addEventListener("click", () => openEntry(entry));
      row.append(button);
      return row;
    })
  );
}

function showEmptyMonth() {
  const isNew = getEntries().length === 0;
  dayDishes.replaceChildren();
  dayDishes.hidden = true;
  dayDetails.replaceChildren();
  logFirstDishButton.hidden = !isNew;

  if (isNew) {
    const heading = document.createElement("h3");
    heading.textContent = "What did you eat last?";
    dayDetails.append(heading);
    addLine(dayDetails, "Log one dish, and it shows up on its day here.");
  } else {
    addLine(dayDetails, `Nothing logged in ${formatMonth(journalMonth)}.`);
  }
}

// Moves the calendar. "step" is -1 for the month before, or 1 for the month after.
function changeMonth(step) {
  const [year, monthNumber] = journalMonth.split("-").map(Number);
  const month = new Date(year, monthNumber - 1 + step, 1); // Rolls over the year by itself.
  journalMonth = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  showJournal();
}

previousMonthButton.addEventListener("click", () => changeMonth(-1));

nextMonthButton.addEventListener("click", () => {
  changeMonth(1);
  // A button that's turned off can't keep the keyboard's place, so move to the other one.
  if (nextMonthButton.disabled) previousMonthButton.focus();
});

logFirstDishButton.addEventListener("click", () => {
  logFormParts.updateDays();
  showScreen("log");
  formHeading.focus();
});

// ---------- Cookbook ----------

let onlyMakeAgain = false; // Which of the two filter buttons is on.

// Shows every dish you've made and all your own recipes, grouped by month, newest first.
function showCookbook() {
  const allRecipes = allDishes
    .filter((dish) => dish.is_own_recipe || dish.home_meals.length > 0)
    .map((dish) => ({ dish, meals: sortHomeMeals(dish.home_meals) }))
    .sort((a, b) => getCookbookDate(b).localeCompare(getCookbookDate(a)));

  const shown = onlyMakeAgain ? allRecipes.filter(({ dish }) => dish.make_again) : allRecipes;

  showEverythingButton.setAttribute("aria-pressed", !onlyMakeAgain);
  showMakeAgainButton.setAttribute("aria-pressed", onlyMakeAgain);

  // Put each dish in its month, like "2026-12". Dishes with no date share the last group.
  const months = new Map();
  for (const recipe of shown) {
    const month = getCookbookDate(recipe).slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(recipe);
  }
  cookbookList.replaceChildren(
    ...[...months].map(([month, recipes]) => createCookbookMonth(month, recipes))
  );

  if (allRecipes.length === 0) {
    cookbookMessage.textContent =
      "Nothing here yet. Cook a dish from your \"Make it at home\" list, and it will show up here. Or add a recipe of your own.";
  } else if (shown.length === 0) {
    cookbookMessage.textContent =
      "None marked yet. Open a dish you've cooked and tick \"We would make it again\".";
  } else {
    cookbookMessage.textContent = "";
  }
}

// When you last cooked it. Your own recipe counts from the day you added it until you cook it.
function getCookbookDate({ dish, meals }) {
  const lastMade = meals[0]?.made_on;
  if (lastMade) return lastMade;
  return dish.is_own_recipe ? formatDate(new Date(dish.created_at)) : "";
}

// Builds one month: its name, how many dishes, and a grid of them.
function createCookbookMonth(month, recipes) {
  const section = document.createElement("section");
  const top = document.createElement("div");
  const heading = document.createElement("h3");
  const grid = document.createElement("ul");

  top.className = "cookbook-month";
  heading.textContent = month ? formatMonth(month) : "No date";
  top.append(heading, createSpan(recipes.length === 1 ? "1 dish" : `${recipes.length} dishes`, ""));

  grid.className = "cookbook-grid";
  for (const { dish, meals } of recipes) {
    const item = document.createElement("li");
    item.append(createCookbookTile(dish, meals));
    grid.append(item);
  }
  section.append(top, grid);
  return section;
}

// Builds one dish in the grid. "meals" is every time you made it, newest first.
function createCookbookTile(dish, meals) {
  const [latestMeal] = meals;
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "cookbook-tile";
  tile.dataset.dish = dish.id; // So "Back" can find it again.

  // Uses the newest photo of your version, even if you skipped the photo last time.
  // Your own recipe can use its own photo. No photo at all? Then it gets a drawing.
  const photo = meals.find((meal) => meal.photoLink)?.photoLink ?? (dish.is_own_recipe ? dish.photoLink : null);
  const picture = createSpan("", "cookbook-picture");
  const image = document.createElement("img");
  image.src = photo ?? getDrawing(dish.dish, true);
  image.alt = ""; // The words below it say what it is.
  picture.append(image);
  const badge = latestMeal ? latestMeal.made_on : "Not cooked yet";
  if (badge) picture.append(createSpan(badge, "cookbook-date"));

  const name = document.createElement("strong");
  name.textContent = dish.dish;
  tile.append(picture, name);
  if (dish.is_own_recipe) tile.append(createSpan("Our recipe", "our-recipe"));
  if (latestMeal) tile.append(createScores(latestMeal));

  tile.addEventListener("click", () => {
    // There's nothing to compare your own recipe with, so open the recipe itself.
    if (dish.is_own_recipe) openRecipe(dish);
    else openCompare(dish, latestMeal);
  });
  return tile;
}

showEverythingButton.addEventListener("click", () => {
  onlyMakeAgain = false;
  showCookbook();
});

showMakeAgainButton.addEventListener("click", () => {
  onlyMakeAgain = true;
  showCookbook();
});

// ---------- Photos ----------

const LONGEST_SIDE = 1600; // In pixels. Sharp on a phone, but quick to upload.

// Phone photos are huge, so we redraw them smaller before uploading.
// Redrawing also drops hidden details, like the GPS spot where it was taken.
async function shrinkPhoto(file, longestSide = LONGEST_SIDE) {
  const original = await createImageBitmap(file);
  const scale = Math.min(1, longestSide / Math.max(original.width, original.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(original.width * scale);
  canvas.height = Math.round(original.height * scale);

  const pen = canvas.getContext("2d");
  pen.fillStyle = "white"; // JPEGs can't be see-through, so use a white background.
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(original, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (smallPhoto) => (smallPhoto ? resolve(smallPhoto) : reject(new Error("No photo made"))),
      "image/jpeg",
      0.8
    );
  });
}

// Remembers the last upload, so trying again doesn't send the same photo twice.
let lastUpload = { file: null, path: null };

// Uploads the photo to your household's private folder and gives back its path.
// If something goes wrong, it throws an error with a message we can show.
async function uploadPhoto(file) {
  if (lastUpload.file === file) return lastUpload.path;

  let smallPhoto;
  try {
    smallPhoto = await shrinkPhoto(file);
  } catch {
    throw new Error("We couldn't open that photo. Try a JPEG or PNG, or save without a photo.");
  }

  const { data: household, error: householdError } = await database
    .from("households")
    .select("id")
    .maybeSingle();

  if (householdError) {
    throw new Error("Your photo didn't upload. Check your connection and try again.");
  }
  if (!household) {
    throw new Error("This account isn't linked to a household yet, so nothing was saved.");
  }

  const path = `${household.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await database.storage
    .from("dish-photos")
    .upload(path, smallPhoto, { contentType: "image/jpeg" });

  if (error) {
    throw new Error("Your photo didn't upload. Check your connection and try again.");
  }

  lastUpload = { file, path };
  return path;
}

// ---------- The photo and days on a form ----------

// "Log a dish" and "We made it" both have a photo and a row of days. This sets them up.
function setUpFormParts(form, getPlaceholder) {
  const photoParts = setUpPhoto(form, getPlaceholder);
  const { showDays, updateDays, getChosenDay } = setUpDays(form);

  // Empties the form, ready for next time.
  function clear() {
    photoParts.clear();
    showDays();
  }

  return { showPhoto: photoParts.showPhoto, updateDays, getChosenDay, clear };
}

// Sets up a form's photo box. "getPlaceholder" gives the drawing to show until there's a photo.
function setUpPhoto(form, getPlaceholder) {
  const fields = form.elements;
  const preview = form.querySelector(".photo-preview");
  const photoLabel = form.querySelector(".photo-label");
  const photoMessage = form.querySelector(".photo-message");
  const removeButton = form.querySelector(".remove-photo");

  // Shows the photo you picked. No photo? Shows the drawing this dish will get instead.
  function showPhoto() {
    const photo = fields.photo.files[0];

    // A photo's temporary link takes up memory until we let it go.
    if (preview.src.startsWith("blob:")) URL.revokeObjectURL(preview.src);

    preview.src = photo ? URL.createObjectURL(photo) : getPlaceholder();
    photoLabel.textContent = photo ? "Change photo" : "Add a photo";
    removeButton.hidden = !photo;
  }

  fields.photo.addEventListener("change", () => {
    photoMessage.textContent = "";
    showPhoto();
  });

  // Runs when the browser can't show the file you picked.
  preview.addEventListener("error", () => {
    if (!fields.photo.files[0]) return;
    fields.photo.value = "";
    showPhoto();
    photoMessage.textContent = "We couldn't open that photo. Try a JPEG or PNG.";
  });

  removeButton.addEventListener("click", () => {
    fields.photo.value = "";
    showPhoto();
    photoMessage.textContent = "Photo removed.";
    fields.photo.focus(); // This button has gone, so keep the keyboard's place.
  });

  // Empties the whole form, including the photo.
  function clear() {
    form.reset();
    lastUpload = { file: null, path: null };
    photoMessage.textContent = "";
    showPhoto();
  }

  return { showPhoto, clear };
}

// Sets up a form's row of days.
function setUpDays(form) {
  const fields = form.elements;
  const recentDays = form.querySelector(".recent-days");
  const anotherDay = form.querySelector("[value=another]");
  const anotherDate = form.querySelector(".another-date");

  // Builds a button for each of the last seven days, ending with today.
  // They're radio buttons underneath, so the arrow keys move between them.
  function showDays() {
    const today = getToday();
    const days = [];

    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
      const day = new Date();
      day.setHours(12); // Noon, so a clock change can't push us into another day.
      day.setDate(day.getDate() - daysAgo);
      days.push(createDayChoice(form.id, day, daysAgo === 0));
    }

    recentDays.replaceChildren(...days);
    recentDays.dataset.today = today;
    anotherDay.checked = false;
    anotherDate.hidden = true;
    fields.date.value = "";
    fields.date.max = today; // No future dates.
  }

  // Left the app open overnight? Move the days along, unless you've started filling this in.
  function updateDays() {
    const boxes = [...form.querySelectorAll("input:not([type=radio], [type=date]), textarea")];
    const started = boxes.some((box) => box.value !== box.defaultValue);
    if (recentDays.dataset.today !== getToday() && !started) showDays();
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateDays();
  });

  // "Another day" opens a date box.
  form.addEventListener("change", (event) => {
    if (event.target.name === "day") anotherDate.hidden = !anotherDay.checked;
  });

  // The day you chose, or null if you picked "Another day" and left it empty.
  function getChosenDay() {
    return anotherDay.checked ? getText(fields.date) : fields.day.value;
  }

  showDays();
  return { showDays, updateDays, getChosenDay };
}

// Builds one day to tap, like "Thu 31".
function createDayChoice(formId, day, isChosen) {
  const choice = document.createElement("div");
  choice.className = "day-choice";

  const input = document.createElement("input");
  input.type = "radio";
  input.name = "day";
  input.value = formatDate(day);
  input.id = `${formId}-${input.value}`;
  input.className = "visually-hidden";
  input.checked = isChosen;

  const label = document.createElement("label");
  label.htmlFor = input.id;
  const weekday = day.toLocaleDateString("en-CA", { weekday: "short" }).replace(".", "");
  const number = document.createElement("strong");
  number.textContent = day.getDate();
  // Only screen readers get the month. On screen, there's no room for it.
  const month = createSpan(` ${day.toLocaleDateString("en-CA", { month: "long" })}`, "visually-hidden");
  label.append(`${weekday} `, number, month);

  choice.append(input, label);
  return choice;
}

const logFormParts = setUpFormParts(form, () => getDrawing(form.elements.dish.value, false));
const madeFormParts = setUpFormParts(madeForm, () => {
  const dish = allDishes.find((each) => each.id === madeDishId);
  return getDrawing(dish?.dish ?? "", true);
});

const recipeFormParts = setUpPhoto(newRecipeForm, () =>
  getDrawing(newRecipeForm.elements.dish.value, true)
);

// The drawing follows the recipe's name as you type.
newRecipeForm.elements.dish.addEventListener("input", () => {
  if (!newRecipeForm.elements.photo.files[0]) recipeFormParts.showPhoto();
});

// ---------- The "Log a dish" form ----------

// The drawing follows the dish's name as you type.
form.elements.dish.addEventListener("input", () => {
  if (!form.elements.photo.files[0]) logFormParts.showPhoto();
});

// If something in the extras needs fixing, open them so you can see it.
dishExtras.addEventListener("invalid", () => (dishExtras.open = true), true);

function clearDishForm() {
  logFormParts.clear();
  dishExtras.open = false;
}

// ---------- Saving a new dish ----------

// Empty boxes are saved as null, which means "not filled in".
// That keeps a missing price different from a price of $0.
function getText(field) {
  return field.value.trim() || null;
}

function getNumber(field) {
  return field.value === "" ? null : Number(field.value);
}

// This only runs once the browser has checked the dish name and numbers.
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fields = form.elements;
  const newDish = {
    dish: getText(fields.dish),
    restaurant: getText(fields.restaurant),
    location: getText(fields.location),
    eaten_on: logFormParts.getChosenDay(),
    price_cad: getNumber(fields.price),
    tip_cad: getNumber(fields.tip),
    servings: getNumber(fields.servings),
    notes: getText(fields.notes),
  };
  const photo = fields.photo.files[0];

  const button = form.querySelector("[type=submit]");
  button.disabled = true;
  message.textContent = "Saving…";

  try {
    if (photo) newDish.photo_path = await uploadPhoto(photo);
  } catch (error) {
    message.textContent = error.message;
    button.disabled = false;
    return;
  }

  // The database adds your household and your user ID by itself.
  // ".select().single()" gives back the new dish's ID, so we can open it.
  const { data: saved, error } = await database
    .from("dishes")
    .insert(newDish)
    .select("id")
    .single();

  button.disabled = false;

  if (error) {
    // 42501 is the database's code for "you're not allowed to do that".
    message.textContent =
      error.code === "42501"
        ? "This account isn't linked to a household yet, so the dish wasn't saved."
        : "That didn't save. What you typed is still here, so check your connection and try again.";
    return;
  }

  clearDishForm();
  message.textContent = `Saved! ${newDish.dish} is in your log.`;
  await showDishes();

  // Open the new dish, so you can rate it while you remember it.
  // Moved to another screen while it saved? Then stay there.
  const dish = allDishes.find((each) => each.id === saved.id);
  if (!dish || currentScreen !== "log") return;
  message.textContent = "";
  openDish(dish, dish.id);
  const place = placesBefore.at(-1);
  place.screen = "journal"; // "Back" goes to its day, not to an empty form.
  place.scroll = 0;
  if (dish.eaten_on) journalMonth = dish.eaten_on.slice(0, 7);
});

// ---------- Start ----------

// Supabase remembers you on this device, so you don't sign in every time.
async function start() {
  const { data } = await database.auth.getSession();

  if (data.session && isPasswordReset) {
    showOnly(newPasswordSection);
    newPasswordHeading.focus();
  } else if (data.session) {
    await showFoodLog(data.session.user);
  } else {
    showSignIn();

    if (linkError) {
      signInMessage.textContent =
        "That link has expired or was already used. " +
        "Resetting your password? Tap \"Forgot password?\" for a new link. " +
        "Creating an account? Try signing in. If that doesn't work, create it again with the same " +
        "email and password, and we'll send a new link.";
      // Tidy the address, so the message doesn't come back after a refresh.
      history.replaceState(null, "", window.location.pathname);
    }
  }
}

start();
